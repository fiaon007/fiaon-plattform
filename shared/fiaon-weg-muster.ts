// Passt ein Weg aus App.tsx (wouter: „/ratgeber/:slug“, „/datenraum/:slug?“) zu einer Adresse? Dieselbe Regel für den Server
// (server/lib/fiaon-vorladen.ts) und den Browser (App.tsx, seiteVorladen). Groß und klein zählen gleich, ein Schrägstrich am Ende stört nicht.
const MUSTER = new Map<string, RegExp>();
const norm = (p: string): string => (p.split(/[?#]/)[0].replace(/\/+$/, "") || "/").toLowerCase();

export function wegPasst(weg: string, adresse: string): boolean {
  const p = norm(adresse);
  if (!weg.includes(":")) return weg.toLowerCase() === p;
  let m = MUSTER.get(weg);
  if (!m) {
    m = new RegExp(`^${weg.toLowerCase().split("/").filter(Boolean).map((t) => t.startsWith(":") ? (t.endsWith("?") ? "(?:/[^/]+)?" : "/[^/]+") : `/${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).join("")}$`);
    MUSTER.set(weg, m);
  }
  return m.test(p);
}
