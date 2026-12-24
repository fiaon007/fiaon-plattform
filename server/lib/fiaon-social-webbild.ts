// ═══════════════════════════════════════════════════════════════════════════
// KLEINE WEB-BILDER VON SELBST (E-640, 24.12.2026)
//
// Bis hierhin rechnete nur das Studio im Browser kleine Bilder (E-296), beim
// Umlegen des Schalters von Hand. Seit die Automatik postet (E-380), legt den
// Schalter niemand mehr um — die Startseite lud je Kachel das große Original
// (rund 350 KB statt 40). Dieser Lauf holt das nach: je Post das ERSTE Bild
// (mehr zeigen Kachel und Karte nicht), schon am Tag vor dem Termin.
//
// Eine Datei nach der anderen, höchstens zwölf je Lauf; gespeichert wird über
// webVariantenSpeichern (dieselben Prüfungen wie aus dem Studio, nie doppelt).
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinDatum } from "./fiaon-time";
import { ensureSocialTabellen, webVariantenSpeichern } from "./fiaon-social";
import { dateiKoepfe, dateiLesen, webVarianten } from "./fiaon-social-dateien";
import { sozialFeedLeeren } from "./fiaon-sozial-feed";
import { feedBildEintraege, WEB_480_BREITE, WEB_480_QUALITAET, type FeedDateiEintrag, type SocialIch } from "@shared/fiaon-social";

const AUTOMATIK: SocialIch = { stufe: "geschaeftsfuehrung", agentId: null, name: "Automatik (Web-Bilder)", darfTrotzdem: false, automatik: true };

/** Ein 480 px breites JPEG — oder null, wenn das Original schon klein genug ist. */
export async function webBildRechnen(inhalt: Buffer): Promise<Buffer | null> {
  const sharp = (await import("sharp")).default;
  const bild = sharp(inhalt, { failOn: "none", limitInputPixels: 40_000_000 });
  const m = await bild.metadata();
  if (!m.width || m.width <= WEB_480_BREITE) return null;
  return bild.rotate().resize({ width: WEB_480_BREITE }).flatten({ background: "#ffffff" }).jpeg({ quality: Math.round(WEB_480_QUALITAET * 100), mozjpeg: true }).toBuffer();
}

export async function webBilderNachziehen(jetzt: Date = new Date(), max = 12): Promise<{ angelegt: number; offen: number }> {
  await ensureSocialTabellen();
  const morgen = berlinDatum(new Date(jetzt.getTime() + 86_400_000));
  const rows = (await sqlPool`
    SELECT id, format, dateien FROM fiaon_social_posts
     WHERE format <> 'story' AND 'instagram' = ANY(kanaele) AND plan_datum <= ${morgen}::date
       AND ((website_sichtbar AND status = 'veroeffentlicht') OR status IN ('freigegeben', 'eingeplant'))
     ORDER BY plan_datum DESC, id DESC LIMIT 60`) as any[];
  const erste = new Map<number, number>(); // Datei → Post
  for (const r of rows) {
    const d = feedBildEintraege(String(r.format), (Array.isArray(r.dateien) ? r.dateien : []) as FeedDateiEintrag[])[0];
    if (d) erste.set(Number(d.datei_id), Number(r.id));
  }
  const ids = Array.from(erste.keys());
  const [koepfe, da] = await Promise.all([dateiKoepfe(ids), webVarianten(ids)]);
  const fehlt = ids.filter((id) => {
    const k = koepfe.get(id);
    return !!k && !da.has(id) && !k.geleert && k.ablage === "db" && k.variante === "original" && (k.mime === "image/jpeg" || k.mime === "image/png") && (k.breite ?? 0) > WEB_480_BREITE;
  });
  let angelegt = 0;
  for (const id of fehlt.slice(0, max)) {
    try {
      const inhalt = await dateiLesen(id);
      const klein = inhalt ? await webBildRechnen(inhalt) : null;
      if (!klein) continue;
      const e = await webVariantenSpeichern(erste.get(id)!, [{ quelle_id: id, inhalt: klein }], AUTOMATIK);
      angelegt += e.angelegt.length;
      if (e.fehler.length) console.warn(`[SOCIAL] Web-Bild ${id}: ${e.fehler[0].error}`);
    } catch (e: any) { console.warn(`[SOCIAL] Web-Bild ${id}: ${String(e?.message ?? e).slice(0, 160)}`); }
  }
  if (angelegt) { sozialFeedLeeren(); console.log(`[SOCIAL] ${angelegt} kleine Web-Bilder angelegt.`); }
  return { angelegt, offen: Math.max(0, fehlt.length - max) };
}
