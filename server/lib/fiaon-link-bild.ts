// ═══════════════════════════════════════════════════════════════════════════
// DAS VORSCHAUBILD ZU EINEM GETEILTEN LINK (E-631, 23.12.2026)
//
// Justin (23.12.2026, WhatsApp mit dem Link der Terminseite): „wenn man den Link sendet, steht da Betriebssystem … schau, dass du
// JEDEN Link von FIAON immer richtig zum Thema anpasst.“ Befund: 306 von 354 Adressen zeigten dasselbe Bild mit dem alten Werbesatz.
//
// Statt hunderte Bilder abzulegen, malt der Server sie: Überschrift und Zeichen der Seite stehen signiert in der Bildadresse
// (/og/bild/<Inhalt>.<Unterschrift>.jpg). Damit hat auch eine Seite, die es heute noch nicht gibt, ab dem ersten Tag ihr Bild, und
// niemand kann fremde Sätze unter unserer Marke malen lassen. Gleicher Inhalt = gleiche Adresse = darf ewig zwischengespeichert
// werden. Aufbau mittig: WhatsApp schneidet die kleine Vorschau quadratisch aus der Mitte.
// Schrift: Inter (OFL) als Pfade, also unabhängig von den Schriften des Servers. Die Zeichnung: shared/fiaon-striche-figuren.ts.
// Die 57+ Business-Seiten mit eigenem Bild (scripts/og-business-bilder.ts) behalten es.
// ═══════════════════════════════════════════════════════════════════════════
import { createHmac, timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ANZAHL, FIGUREN, type Figur } from "@shared/fiaon-striche-figuren";
import { MARKE_BOX, MARKE_PFAD } from "@shared/fiaon-marke";

export type LinkWelt = "fiaon" | "global" | "intern";
export interface LinkBild {
  /** Überschrift im Bild (ohne „— FIAON“) */ titel: string;
  figur: Figur; welt: LinkWelt;
  /** kleine Zeile darüber */ auge?: string;
  /** Porträt in der Uhr: „justin“ oder die Nummer eines Partner-Fotos (fiaon_partner_dokumente, Art „foto“) */ foto?: string;
}
const FASSUNG = 1;
const BASIS = "https://fiaon.com";
const geheimnis = () => process.env.SESSION_SECRET || "fiaon-dev-link-bild";
const unterschrift = (s: string) => createHmac("sha256", geheimnis()).update(`link-bild.${s}`).digest("hex").slice(0, 20);

/** Der Titel einer Seite, wie er im Bild steht: ohne angehängten Markennamen (die Marke steht darunter). */
export function bildTitel(roh: string): string {
  const t = String(roh ?? "").replace(/\s+/g, " ").trim();
  const kurz = t.replace(/\s*[|·–—-]\s*(Mein )?FIAON( (Global|Office|Chefbüro|Partner-Netzwerk|partner network|Ratgeber|Verwaltung|Team|Buchhaltung))?\s*$/i, "").trim();
  return (kurz || t).slice(0, 110);
}
export function linkBildUrl(b: LinkBild): string {
  const inhalt = Buffer.from(JSON.stringify([FASSUNG, bildTitel(b.titel), b.figur, b.welt, b.auge ?? "", b.foto ?? ""]), "utf8").toString("base64url");
  return `${BASIS}/og/bild/${inhalt}.${unterschrift(inhalt)}.jpg`;
}
/** Was steht in der Bildadresse? null = gefälscht oder kaputt. */
export function linkBildAus(datei: string): LinkBild | null {
  const m = String(datei ?? "").match(/^([A-Za-z0-9_-]{8,700})\.([0-9a-f]{20})\.jpg$/);
  if (!m) return null;
  const a = Buffer.from(unterschrift(m[1])), b = Buffer.from(m[2]);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const [fassung, titel, figur, welt, auge, foto] = JSON.parse(Buffer.from(m[1], "base64url").toString("utf8"));
    if (fassung !== FASSUNG || !(figur in FIGUREN)) return null;
    return { titel: String(titel), figur, welt, auge: auge || undefined, foto: foto || undefined };
  } catch { return null; }
}

// ── Schrift ─────────────────────────────────────────────────────────────────
type Schrift = { unitsPerEm: number; layout(t: string): { glyphs: { id: number; path: { toSVG(): string } }[]; positions: { xAdvance: number; xOffset: number }[]; advanceWidth: number } };
const schriften = new Map<number, Schrift>();
async function schrift(gewicht: 300 | 500): Promise<Schrift> {
  const da = schriften.get(gewicht); if (da) return da;
  const datei = [path.resolve(process.cwd(), "server/assets/schrift", `inter-${gewicht}.ttf`), path.resolve(import.meta.dirname, "../assets/schrift", `inter-${gewicht}.ttf`), path.resolve(import.meta.dirname, "../server/assets/schrift", `inter-${gewicht}.ttf`)].find((d) => fs.existsSync(d));
  if (!datei) throw new Error(`Schrift inter-${gewicht}.ttf fehlt`);
  // @ts-expect-error — fontkit bringt keine Typen mit
  const fk: any = await import("fontkit"); const f = (fk.create ?? fk.default.create)(fs.readFileSync(datei)) as Schrift;
  schriften.set(gewicht, f); return f;
}
const breite = (f: Schrift, t: string, gr: number, lauf: number) => (f.layout(t).advanceWidth / f.unitsPerEm) * gr + lauf * gr * Math.max(0, t.length - 1);
/** Eine Zeile Text als Pfade, mittig um x. Zeichen, die es in der Schrift nicht gibt (Emoji), fallen weg. */
function zeileSvg(f: Schrift, t: string, x: number, y: number, gr: number, farbe: string, lauf = 0): string {
  const l = f.layout(t), k = gr / f.unitsPerEm; let px = x - breite(f, t, gr, lauf) / 2, aus = "";
  l.glyphs.forEach((g, i) => { if (g.id) aus += `<path transform="translate(${(px + l.positions[i].xOffset * k).toFixed(2)} ${y}) scale(${k.toFixed(5)} ${(-k).toFixed(5)})" d="${g.path.toSVG()}"/>`; px += l.positions[i].xAdvance * k + lauf * gr; });
  return `<g fill="${farbe}">${aus}</g>`;
}
/** Bricht die Überschrift ausgewogen um: so groß wie möglich, höchstens drei Zeilen, keine einsame letzte Silbe. */
function umbruch(f: Schrift, text: string, platz: number): { zeilen: string[]; gr: number } {
  const w = text.split(" "); const lauf = -0.03;
  for (const [gr, max] of [[72, 1], [66, 2], [58, 2], [50, 2], [46, 3], [40, 3], [34, 3]] as const) {
    let beste: { zeilen: string[]; schief: number } | null = null;
    const teile = (n: number, ab: number, bisher: string[]) => {
      if (n === 1) { const z = [...bisher, w.slice(ab).join(" ")]; if (!z[z.length - 1]) return; const br = z.map((q) => breite(f, q, gr, lauf)); if (Math.max(...br) > platz) return; const schief = Math.max(...br) - Math.min(...br) + (z.length > 1 && br[br.length - 1] < platz * 0.22 ? 400 : 0); if (!beste || schief < beste.schief) beste = { zeilen: z, schief }; return; }
      for (let i = ab + 1; i <= w.length - n + 1; i++) { const z = w.slice(ab, i).join(" "); if (breite(f, z, gr, lauf) > platz) break; teile(n - 1, i, [...bisher, z]); }
    };
    for (let n = 1; n <= max; n++) { teile(n, 0, []); if (beste) return { zeilen: (beste as { zeilen: string[] }).zeilen, gr }; }
  }
  return { zeilen: [text.slice(0, 60)], gr: 34 };
}

// ── Das Bild ────────────────────────────────────────────────────────────────
const B = 1200, H = 630;
const WELTEN: Record<LinkWelt, { grund: string; tinte: string; leise: string; strich: [number, number, number]; blau: [number, number, number]; marke: "fiaon" | "global"; karo: string }> = {
  fiaon: { grund: `<linearGradient id="g" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="#1d2e55"/><stop offset=".5" stop-color="#121f3f"/><stop offset="1" stop-color="#0a1430"/></linearGradient><radialGradient id="l" cx=".5" cy=".3" r=".52"><stop stop-color="#3b7dff" stop-opacity=".34"/><stop offset="1" stop-color="#3b7dff" stop-opacity="0"/></radialGradient>`, tinte: "#ffffff", leise: "#a9c0ea", strich: [226, 236, 255], blau: [112, 178, 255], marke: "fiaon", karo: "rgba(150,185,245,.085)" },
  global: { grund: `<linearGradient id="g" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#ffffff"/><stop offset=".55" stop-color="#f1f5fb"/><stop offset="1" stop-color="#dfe9f8"/></linearGradient><radialGradient id="l" cx=".5" cy=".28" r=".5"><stop stop-color="#288dfa" stop-opacity=".2"/><stop offset="1" stop-color="#288dfa" stop-opacity="0"/></radialGradient>`, tinte: "#0c1a2e", leise: "#4c6185", strich: [12, 26, 46], blau: [29, 78, 216], marke: "global", karo: "rgba(12,26,46,.05)" },
  intern: { grund: `<linearGradient id="g" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#e9eaed"/></linearGradient><radialGradient id="l" cx=".5" cy=".3" r=".5"><stop stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>`, tinte: "#1d1d1f", leise: "#6e6e73", strich: [29, 29, 31], blau: [110, 110, 115], marke: "fiaon", karo: "rgba(0,0,0,.035)" },
};
/** Bei diesen Figuren ist ein anderer Augenblick der Bewegung schöner als der Anfang. */
const AUGENBLICK: Partial<Record<Figur, number>> = { ueberblick: 5, absicherung: 5.2, sparen: 6, uhr: 3.2, stimme: 2.35, finanzierung: 3.4, zusatz: 1.9 };

function figurSvg(figur: Figur, cx: number, cy: number, r: number, w: (typeof WELTEN)[LinkWelt]): string {
  const f = FIGUREN[figur]; let aus = "";
  for (let i = 0; i < ANZAHL; i++) {
    const [x, y, wi, l, a, bl] = f(i, { t: AUGENBLICK[figur] ?? 2.6, anteil: 0, breit: figur === "stimme" ? 1.9 : 1, zx: null, zy: null }); if (a < 0.03 || l <= 0) continue;
    const dx = (Math.cos(wi) * l * r) / 2, dy = (Math.sin(wi) * l * r) / 2, px = cx + x * r, py = cy + y * r; const c = w.strich.map((q, k) => Math.round(q + (w.blau[k] - q) * Math.min(1, bl)));
    aus += `<path d="M${(px - dx).toFixed(1)} ${(py - dy).toFixed(1)}L${(px + dx).toFixed(1)} ${(py + dy).toFixed(1)}" stroke="rgb(${c})" stroke-opacity="${Math.min(1, a).toFixed(2)}" stroke-width="${(2.4 * (0.62 + 0.38 * a)).toFixed(2)}"/>`;
  }
  return `<g stroke-linecap="round" fill="none">${aus}</g>`;
}

async function fotoLesen(foto: string): Promise<Buffer | null> {
  if (foto === "justin") { const d = [path.resolve(import.meta.dirname, "public/portraits/justin.jpg"), path.resolve(process.cwd(), "dist/public/portraits/justin.jpg"), path.resolve(process.cwd(), "client/public/portraits/justin.jpg")].find((x) => fs.existsSync(x)); return d ? fs.readFileSync(d) : null; }
  if (!/^\d{1,9}$/.test(foto)) return null;
  const { sqlPool } = await import("./db-pool");
  const [d] = (await sqlPool`SELECT inhalt FROM fiaon_partner_dokumente WHERE id = ${Number(foto)} AND art = 'foto' AND entfernt_am IS NULL`) as any[];
  return d ? Buffer.from(d.inhalt) : null;
}

export async function linkBildMalen(b: LinkBild): Promise<Buffer> {
  const sharp = (await import("sharp")).default; const w = WELTEN[b.welt] ?? WELTEN.fiaon; const [leicht, mittel] = [await schrift(300), await schrift(500)];
  const roh = b.foto ? await fotoLesen(b.foto).catch(() => null) : null;
  const { zeilen, gr } = umbruch(leicht, b.titel, 1010); const hoch = gr * 1.1, block = zeilen.length * hoch; const r = 148 - (zeilen.length - 1) * 12, cy = 44 + r; const ab = cy + r + (roh ? 30 : 12), bis = 548;
  const obenText = ab + Math.max(0, (bis - ab - block - (b.auge ? 34 : 0)) / 2); let y = obenText; let text = "";
  if (b.auge) { text += zeileSvg(mittel, b.auge, B / 2, y + 16, 22, w.leise, 0.01); y += 34; }
  zeilen.forEach((z, i) => { text += zeileSvg(leicht, z, B / 2, y + hoch * (i + 0.8), gr, w.tinte, -0.03); });
  const box = MARKE_BOX[w.marke], mh = 22, mk = mh / box.h, mb = box.b * mk;
  let karo = ""; for (let x = 24; x < B; x += 96) karo += `M${x} 0V${H}`; for (let q = 27; q < H; q += 96) karo += `M0 ${q}H${B}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${H}" viewBox="0 0 ${B} ${H}"><defs>${w.grund}</defs><rect width="${B}" height="${H}" fill="url(#g)"/><path d="${karo}" stroke="${w.karo}" fill="none"/><rect width="${B}" height="${H}" fill="url(#l)"/>${figurSvg(roh ? "uhr" : b.figur, B / 2, cy, roh ? r + 12 : r, w)}${text}<g transform="translate(${((B - mb) / 2).toFixed(1)} ${(599 - mh).toFixed(1)}) scale(${mk.toFixed(5)}) translate(${-box.x} ${-box.y})" fill="${w.tinte}"><path d="${MARKE_PFAD[w.marke]}"/></g></svg>`;
  let bild = sharp(Buffer.from(svg));
  if (roh) {
    const d = Math.round((r + 12) * 1.56); const m = await sharp(roh).rotate().toBuffer({ resolveWithObject: true }); const s = Math.min(m.info.width, m.info.height);
    const rund = await sharp(m.data).extract({ left: Math.round((m.info.width - s) / 2), top: Math.round((m.info.height - s) * 0.09), width: s, height: s }).resize(d, d).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}" fill="#fff"/></svg>`), blend: "dest-in" }]).png().toBuffer();
    bild = bild.composite([{ input: rund, left: Math.round(B / 2 - d / 2), top: Math.round(cy - d / 2) }]);
  }
  return bild.jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}

// ── Ausliefern: gemalt wird jedes Bild einmal, höchstens zwei zugleich ──────
const speicher = new Map<string, Buffer>(); const laufend = new Map<string, Promise<Buffer>>(); let aktiv = 0; const schlange: (() => void)[] = [];
export async function linkBildHolen(datei: string): Promise<Buffer | null> {
  const b = linkBildAus(datei); if (!b) return null;
  const da = speicher.get(datei); if (da) return da; const l = laufend.get(datei); if (l) return l;
  const p = (async () => {
    if (aktiv >= 2) await new Promise<void>((r) => schlange.push(r)); aktiv++;
    try { const j = await linkBildMalen(b); speicher.set(datei, j); if (speicher.size > 240) speicher.delete(speicher.keys().next().value!); return j; }
    finally { aktiv--; schlange.shift()?.(); laufend.delete(datei); }
  })();
  laufend.set(datei, p); return p;
}
