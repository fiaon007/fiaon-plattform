// ═══════════════════════════════════════════════════════════════════════════
// Baut client/src/styles/chefbuero-neutral.css (E-568, 21.12.2026)
//
// Justin: „es soll nichts mehr Blaues geben“. Die übernommenen /admin-Seiten tragen ihr Blau in Tailwind-Klassen
// (bg-blue-50, text-[#2563eb]) und in Inline-Stilen (style={{ color: "#2563eb" }}). Dieses Skript liest ALLE Seiten,
// die im Chefbüro laufen, sammelt jede bläuliche Farbe und schreibt je Farbe eine neutrale Regel — nur gültig im
// Rahmen .cbn und in Fenstern, die am body hängen. Unter /admin und im Office ändert sich nichts.
//
// Aufruf:  npx tsx scripts/chefbuero-neutral-bauen.ts          schreibt die Datei
//          npx tsx scripts/chefbuero-neutral-bauen.ts --pruefen meldet nur, ob sie noch zum Quelltext passt
// Neue Seite oder neue Farbe → einmal laufen lassen; scripts/pruef-e568-chefbuero.ts merkt, wenn es vergessen wurde.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const QUELLE = join(WURZEL, "client/src");
export const ZIEL = join(QUELLE, "styles/chefbuero-neutral.css");
/** Alte, nirgends mehr eingehängte Bauteile und die Hülle von /admin selbst. */
const NICHT = /AdminShell|AdminCodeGate|CeoMindOS|KnowledgeBase|CommandCenterLayout|ActivityFeed|UserDeepDivePanel|LiveRadar|AdminRevenueDashboard|AdminAppDetail|AdminApplicationsManager|GlobalSearch|KeyboardShortcuts|NotificationsPanel|N8NEmailDashboard/;

/** Gemeinsame Stile, aus denen die übernommenen Seiten Klassen nehmen. */
const GEMEINSAM = ["index.css", "styles/admin-3d.css", "styles/ratgeber.css", "styles/finanz-tiefe.css", "styles/fiaon-design.css", "styles/fiaon-blase.css"].filter((f) => existsSync(join(QUELLE, f)));

export function quellDateien(): string[] {
  const aus: string[] = [];
  const lauf = (d: string, tief: boolean, wenn: (n: string) => boolean) => {
    for (const e of readdirSync(join(QUELLE, d), { withFileTypes: true })) {
      if (e.isDirectory()) { if (tief) lauf(join(d, e.name), true, wenn); continue; }
      if (/\.tsx$/.test(e.name) && wenn(e.name) && !NICHT.test(e.name)) aus.push(join(d, e.name));
    }
  };
  lauf("components/admin", true, () => true);
  lauf("components/whatsapp", true, () => true);
  lauf("pages", false, (n) => /^(admin-|mail-zentrale)/.test(n));
  aus.push("pages/agent/space.tsx", "lib/fiaon-zeichen.tsx", "components/FiaonFilter.tsx", "components/FiaonEbene.tsx", "components/BoniAmpel.tsx", "components/AnrufPlayer.tsx");
  return aus.filter((f) => existsSync(join(QUELLE, f))).sort();
}

type RGBA = [number, number, number, number];
export function lesen(t: string): RGBA | null {
  if (t[0] === "#") {
    let h = t.slice(1); if (h.length === 3) h = Array.from(h).map((x) => x + x).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1) as RGBA;
  }
  const z = t.match(/[\d.]+/g); if (!z || z.length < 3) return null;
  return [+z[0], +z[1], +z[2], z[3] === undefined ? 1 : +z[3]];
}
/** Bläulich = der Blauanteil führt (Blau, Himmelblau, Navy, Schiefer, Violett). */
export const blaeulich = ([r, g, b]: RGBA): boolean => b - r >= 5 && b >= g;
/** Kräftig genug, dass man es als Blau sieht — das darf nirgends mehr stehen. */
export const blau = (c: RGBA): boolean => blaeulich(c) && c[2] - c[0] > 26;
const hell = ([r, g, b]: RGBA) => (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
const kraft = ([r, , b]: RGBA) => (b - r) / 255;
const s = (n: number) => String(+n.toFixed(3)).replace(/^0\./, ".");

const alsText = (c: RGBA) => { const l = hell(c); return l > 0.8 ? "#d2d2d7" : l > 0.62 ? (kraft(c) > 0.3 ? "#6e6e73" : "#86868b") : l > 0.38 && kraft(c) < 0.3 ? "#6e6e73" : l > 0.25 && kraft(c) < 0.2 ? "#3a3a3c" : "#1d1d1f"; };
const alsFlaeche = (c: RGBA) => { const l = hell(c); if (c[3] < 0.9) return l > 0.85 ? `rgba(255, 255, 255, ${s(c[3])})` : `rgba(0, 0, 0, ${s(Math.min(0.5, c[3] * (l > 0.3 ? 0.55 : 0.8)))})`; return l > 0.955 ? "#fafafb" : l > 0.88 ? "#f2f2f4" : l > 0.7 ? "#d9d9de" : l > 0.62 ? "#8e8e93" : "#1d1d1f"; };
const alsRand = (c: RGBA) => { const l = hell(c); return c[3] < 0.9 ? `rgba(0, 0, 0, ${s(Math.min(0.2, c[3] * 0.5))})` : l > 0.85 ? "rgba(0, 0, 0, .08)" : l > 0.62 ? "rgba(0, 0, 0, .18)" : "#1d1d1f"; };

/** Tailwind-Paletten mit Blauanteil (Tailwind 3). */
const TW: Record<string, string[]> = {
  slate: ["#f8fafc", "#f1f5f9", "#e2e8f0", "#cbd5e1", "#94a3b8", "#64748b", "#475569", "#334155", "#1e293b", "#0f172a", "#020617"],
  gray: ["#f9fafb", "#f3f4f6", "#e5e7eb", "#d1d5db", "#9ca3af", "#6b7280", "#4b5563", "#374151", "#1f2937", "#111827", "#030712"],
  blue: ["#eff6ff", "#dbeafe", "#bfdbfe", "#93c5fd", "#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8", "#1e40af", "#1e3a8a", "#172554"],
  sky: ["#f0f9ff", "#e0f2fe", "#bae6fd", "#7dd3fc", "#38bdf8", "#0ea5e9", "#0284c7", "#0369a1", "#075985", "#0c4a6e", "#082f49"],
  indigo: ["#eef2ff", "#e0e7ff", "#c7d2fe", "#a5b4fc", "#818cf8", "#6366f1", "#4f46e5", "#4338ca", "#3730a3", "#312e81", "#1e1b4b"],
  cyan: ["#ecfeff", "#cffafe", "#a5f3fc", "#67e8f9", "#22d3ee", "#06b6d4", "#0891b2", "#0e7490", "#155e75", "#164e63", "#083344"],
  teal: ["#f0fdfa", "#ccfbf1", "#99f6e4", "#5eead4", "#2dd4bf", "#14b8a6", "#0d9488", "#0f766e", "#115e59", "#134e4a", "#042f2e"],
  violet: ["#f5f3ff", "#ede9fe", "#ddd6fe", "#c4b5fd", "#a78bfa", "#8b5cf6", "#7c3aed", "#6d28d9", "#5b21b6", "#4c1d95", "#2e1065"],
  purple: ["#faf5ff", "#f3e8ff", "#e9d5ff", "#d8b4fe", "#c084fc", "#a855f7", "#9333ea", "#7e22ce", "#6b21a8", "#581c87", "#3b0764"],
};
const STUFE = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
const KLASSE = /(?<![\w-])((?:[a-z-]+:)*)(bg|text|border(?:-[trblxy])?|ring|from|to|via|accent|fill|stroke|divide|outline|decoration|placeholder)-(?:(slate|gray|blue|sky|indigo|cyan|teal|violet|purple)-(\d{2,3})(?:\/(\d{1,3}))?|\[(#[0-9a-fA-F]{3,8})\](?:\/(\d{1,3}))?)(?![\w-])/g;
/** Zustände, die ein Selektor ausdrücken kann. sm:/md:/… stehen in einer Medienregel und werden wie ohne behandelt. */
const ZUSTAND: Record<string, string> = { hover: ":hover", focus: ":focus", "focus-visible": ":focus-visible", "focus-within": ":focus-within", active: ":active", disabled: ":disabled", placeholder: "::placeholder" };

const WO = [".cbn", "body.cbn-koerper > :not([id='root']):not(script):not(style)"];
/** Die Academy-Bühne ist von Haus aus dunkel gebaut (weiße Schrift) — sie wird als Ganzes umgestellt (chefbuero-neu.css). */
const NICHT_IN = ':not([data-fiaon="academy-start"], [data-fiaon="academy-start"] *)';
const esc = (k: string) => k.replace(/[^a-zA-Z0-9_-]/g, (z) => `\\${z}`);

export function bauen(): string {
  const text = quellDateien().map((f) => readFileSync(join(QUELLE, f), "utf8")).join("\n");
  const regeln = new Map<string, Set<string>>(); // Deklaration → Selektoren
  const dazu = (sel: string, dekl: string) => { if (!regeln.has(dekl)) regeln.set(dekl, new Set()); regeln.get(dekl)!.add(sel); };

  // 1 · Tailwind-Klassen
  for (const m of Array.from(text.matchAll(KLASSE))) {
    const [klasse, vor, art, familie, stufe, deck1, hex, deck2] = m;
    const c = lesen(hex ?? TW[familie]?.[STUFE.indexOf(stufe)] ?? ""); if (!c || !blaeulich(c)) continue;
    const deck = deck1 ?? deck2; const f: RGBA = [c[0], c[1], c[2], deck ? +deck / 100 : 1];
    const teile = vor.split(":").filter(Boolean); let zustand = ""; let gruppe = "";
    for (const t of teile) { if (ZUSTAND[t]) zustand += ZUSTAND[t]; else if (t === "group-hover") gruppe = ".group:hover "; }
    const sel = `${gruppe}.${esc(klasse)}${zustand}`;
    if (art === "text") dazu(sel, `color: ${alsText(f)} !important`);
    else if (art === "bg") dazu(sel, `background-color: ${alsFlaeche(f)} !important`);
    else if (art.startsWith("border") || art === "outline" || art === "decoration") dazu(sel, `${art === "outline" ? "outline-color" : art === "decoration" ? "text-decoration-color" : "border-color"}: ${alsRand(f)} !important`);
    else if (art === "divide") dazu(`${sel} > * + *`, `border-color: ${alsRand(f)} !important`);
    else if (art === "ring") dazu(sel, "--tw-ring-color: rgba(0, 0, 0, .1) !important");
    else if (art === "accent") dazu(sel, "accent-color: #1d1d1f !important");
    else if (art === "fill" || art === "stroke") dazu(sel, `${art}: ${alsText(f)} !important`);
    else if (art === "placeholder") dazu(`${sel}::placeholder`, `color: ${alsText(f)} !important`);
    else { const v = alsFlaeche(f); dazu(sel, art === "from" ? `--tw-gradient-from: ${v} var(--tw-gradient-from-position) !important; --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to) !important` : art === "to" ? `--tw-gradient-to: ${v} var(--tw-gradient-to-position) !important` : `--tw-gradient-stops: var(--tw-gradient-from), ${v}, var(--tw-gradient-to) !important`); }
  }

  // 2 · Inline-Farben. Der Browser schreibt sie als „rgb(37, 99, 235)“ ins style-Attribut — danach wird gesucht.
  const farben = new Map<string, RGBA>();
  for (const m of Array.from(text.matchAll(/#[0-9a-fA-F]{6}\b|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)/g))) {
    const c = lesen(m[0]); if (!c || !blaeulich(c)) continue;
    const a = c[3] >= 1 ? "" : `, ${+c[3].toFixed(3)}`;
    farben.set(`rgb${a ? "a" : ""}(${c[0]}, ${c[1]}, ${c[2]}${a})`, c);
  }
  const roh = new Set<string>();
  for (const [t, c] of Array.from(farben.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
    dazu(`[style^="color: ${t}"]`, `color: ${alsText(c)} !important`); dazu(`[style*="; color: ${t}"]`, `color: ${alsText(c)} !important`);
    dazu(`[style*="background: ${t}"]`, `background: ${alsFlaeche(c)} !important`); dazu(`[style*="background-color: ${t}"]`, `background-color: ${alsFlaeche(c)} !important`);
    for (const st of ["solid", "dashed", "dotted"]) dazu(`[style*="${st} ${t}"]`, `border-color: ${alsRand(c)} !important`);
    dazu(`[style*="border-color: ${t}"]`, `border-color: ${alsRand(c)} !important`);
    if (kraft(c) > 0.1) { dazu(`[style*="gradient("][style*="${t}"]`, `background-image: ${c[3] < 0.9 || hell(c) > 0.7 ? "linear-gradient(180deg, #fff, #f5f5f7)" : "linear-gradient(160deg, #2c2c2e, #1d1d1f)"} !important`); }
    dazu(`[style*="stroke: ${t}"]`, `stroke: ${alsText(c)} !important`); dazu(`[style*="fill: ${t}"]`, `fill: ${alsText(c)} !important`);
  }
  // Eigene Variablen im style-Attribut (style={{ "--c": "#7c3aed" }}) stehen dort roh, wie geschrieben.
  for (const m of Array.from(new Set((text.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map((h) => h.toLowerCase())))) {
    const c = lesen(m)!; if (!blau(c)) continue;
    for (const v of ["--c", "--kante", "--f", "--ton"]) if (text.includes(`"${v}"`)) dazu(`:is([style*="${v}: ${m}" i], [style*="${v}:${m}" i])`, `${v}: ${hell(c) > 0.62 ? "#8e8e93" : "#1d1d1f"} !important`);
  }
  // 3 · Farben als SVG-Attribut (Diagramme): <path stroke="#2563eb">
  for (const m of Array.from(text.matchAll(/#[0-9a-fA-F]{6}\b/g))) { const c = lesen(m[0]); if (c && blaeulich(c)) roh.add(m[0].toLowerCase()); }
  for (const h of Array.from(roh).sort()) { const c = lesen(h)!; for (const a of ["fill", "stroke", "stop-color"]) dazu(`[${a}="${h}" i]`, `${a}: ${hell(c) > 0.85 ? "#e5e5ea" : alsText(c)} !important`); }

  // 4 · <style>-Blöcke in den Seiten und die gemeinsamen Klassen der Verwaltung (.fi-…, .a3-…): jede Regel mit bläulicher
  //     Farbe bekommt eine neutrale Schwester mit Vorrang. Aus den gemeinsamen Dateien nur Klassen, die hier vorkommen.
  const extra: string[] = [];
  const schwestern = (css: string, nurBenutzte: boolean) => {
    let wurzel: postcss.Root; try { wurzel = postcss.parse(css); } catch { return; }
    wurzel.walkRules((r) => {
      if (r.parent && /keyframes/.test((r.parent as any).name ?? "")) return;
      const dekl: string[] = [];
      r.walkDecls((d) => {
        const art = /^(color|fill|stroke|caret-color)$/.test(d.prop) ? alsText : /^background/.test(d.prop) ? alsFlaeche : /^(border|outline)|shadow$/.test(d.prop) ? alsRand : d.prop.startsWith("--") ? alsText : null;
        if (!art) return;
        const neuWert = d.value.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^()]*\)/g, (t) => { const c = lesen(t); return c && blaeulich(c) ? art(c) : t; });
        if (neuWert !== d.value) dekl.push(`${d.prop}: ${neuWert}${d.important ? " !important" : ""}`);
      });
      // Text im Verlauf: Die Kurzform „background“ würde den Zuschnitt auf die Schrift löschen — er kommt wieder mit.
      if (dekl.length && r.nodes.some((n) => n.type === "decl" && /background-clip$/.test(n.prop) && n.value === "text")) dekl.push("-webkit-background-clip: text", "background-clip: text");
      if (!dekl.length) return;
      const sels = r.selectors.filter((x) => !/^(html|body|:root|#root)/.test(x) && /\.[a-z]/.test(x)
        && (!nurBenutzte || (x.match(/\.(?:fi|fiaon|a3|td|rg|ft|admin)-[a-z0-9-]+/g) ?? []).some((k) => text.includes(k.slice(1)))));
      const sel = sels.flatMap((x) => WO.map((w) => `${w} ${x.replace(/^\.admin-flaeche /, "")}`)).join(", ");
      if (!sel) return;
      const um = r.parent?.type === "atrule" && (r.parent as postcss.AtRule).name === "media" ? `@media ${(r.parent as postcss.AtRule).params}` : "";
      extra.push(um ? `${um} { ${sel} { ${dekl.join("; ")}; } }` : `${sel} { ${dekl.join("; ")}; }`);
    });
  };
  for (const f of quellDateien()) for (const roh of Array.from(readFileSync(join(QUELLE, f), "utf8").matchAll(/(?:<style>\{|= |=)`([^`]*\{[^`]*:[^`]*\}[^`]*)`/g))) {
    const m = ["", roh[1].replace(/\$\{[^}]*\}/g, "0")];
    if (/#[0-9a-fA-F]{3,6}\b|rgba?\(/.test(m[1]) && /^\s*(\.|@|\/\*|[a-z]+[ .{])/.test(m[1])) schwestern(m[1], false);
  }
  for (const f of GEMEINSAM) schwestern(readFileSync(join(QUELLE, f), "utf8"), true);

  // 5 · Die Farb-Variablen der Verwaltung (--fi-…): einmal neutral, auch für die, die auf andere verweisen.
  const vars: string[] = [];
  postcss.parse(readFileSync(join(QUELLE, "styles/fiaon-design.css"), "utf8")).walkRules(":root", (r) => {
    if (r.parent?.type !== "root") return;
    r.walkDecls(/^--fi-/, (d) => {
      const art = /linie|border/.test(d.prop) ? alsRand : /schatten/.test(d.prop) ? alsRand : /flaeche|seite|karte|tint|backdrop/.test(d.prop) ? alsFlaeche : alsText;
      const v = d.value.replace(/#[0-9a-fA-F]{6}\b|rgba?\([^()]*\)/g, (t) => { const c = lesen(t); return c && blaeulich(c) ? art(c) : t; });
      if (v !== d.value || /var\(--fi-/.test(v)) vars.push(`${d.prop}: ${v}`);
    });
  });
  extra.push(`${WO.join(", ")} { ${vars.join("; ")}; }`);

  const kopf = `/* ═══════════════════════════════════════════════════════════════════════════
   DIE NEUTRALE SCHICHT DES CHEFBÜROS (E-568) — ERZEUGT, nicht von Hand ändern
   Quelle: scripts/chefbuero-neutral-bauen.ts (liest alle Seiten, die im Chefbüro laufen).
   Nimmt das Blau aus Tailwind-Klassen und Inline-Stilen: Graphit für Schrift und Knöpfe, Grau für Flächen und Ränder.
   Gilt nur im Rahmen .cbn und in Fenstern am body. Rot, Grün und Bernstein bleiben — sie tragen Bedeutung.
   ═══════════════════════════════════════════════════════════════════════════ */\n`;
  const bloecke = Array.from(regeln.entries()).map(([dekl, sels]) => {
    const liste = Array.from(sels).sort();
    return `:is(${WO.join(", ")}) :is(${liste.join(", ")})${NICHT_IN} { ${dekl}; }`;
  });
  // „::placeholder“ darf nicht in :is() stehen — diese Regeln einzeln ausschreiben.
  const flach = bloecke.flatMap((b) => {
    if (!b.includes("::placeholder")) return [b];
    const m = /^:is\(.*?\) :is\((.*)\):not\(\[data[^{]*\{ (.*) \}$/.exec(b)!; const alle = m[1].split(/, (?=\.|\[)/);
    const mit = alle.filter((x) => x.includes("::placeholder")), ohne = alle.filter((x) => !x.includes("::placeholder"));
    return [...(ohne.length ? [`:is(${WO.join(", ")}) :is(${ohne.join(", ")}) { ${m[2]} }`] : []), ...mit.flatMap((x) => WO.map((w) => `${w} ${x} { ${m[2]} }`))];
  });
  return kopf + flach.join("\n") + "\n" + extra.join("\n") + "\n";
}

if (process.argv[1] && /chefbuero-neutral-bauen/.test(process.argv[1])) {
  const neu = bauen(); const alt = existsSync(ZIEL) ? readFileSync(ZIEL, "utf8") : "";
  if (process.argv.includes("--pruefen")) { console.log(neu === alt ? "chefbuero-neutral.css ist aktuell" : "chefbuero-neutral.css ist VERALTET — einmal scripts/chefbuero-neutral-bauen.ts laufen lassen"); process.exit(neu === alt ? 0 : 1); }
  writeFileSync(ZIEL, neu); console.log(`geschrieben: ${(neu.length / 1024).toFixed(0)} KB, ${neu.split("\n").length} Zeilen`);
}
