// ═══════════════════════════════════════════════════════════════════════════
// REELS ALS FILM AUF DER WEBSITE (E-640, 24.12.2026)
//
// Vorher zeigte die große Ansicht bei Reels nur das Titelbild. Unsere Reels
// wiegen 16–30 MB — zu schwer für eine Website. Das Bauwerkzeug auf dem Mac
// (bau/web_film.py) rechnet deshalb eine kleine Fassung (720 px, 1–3 MB) und
// schickt sie hierher; der Server rechnet keine Filme.
//
// Gespeichert als variante „web_loop“ mit quelle_id = Original. Der Server prüft
// selbst: MP4 mit Anfangsdaten vorne, hochkant, Maße, Größe, gleiche Laufzeit wie
// das Original und dass das Original der aktuelle Film DIESES Reels ist.
// ═══════════════════════════════════════════════════════════════════════════
import { createHash } from "crypto";
import { sqlPool } from "./db-pool";
import { ensureSocialTabellen, SocialFehlerWurf } from "./fiaon-social";
import { dateiSchreiben, dateiTypAusBytes } from "./fiaon-social-dateien";
import { WEB_FILM_MAX_BREITE, WEB_FILM_MAX_BYTES } from "@shared/fiaon-sozial-feed";

const nein = (status: number, text: string, code: ConstructorParameters<typeof SocialFehlerWurf>[2]) => new SocialFehlerWurf(status, text, code);

export async function webFilmSpeichern(externId: string, inhalt: Buffer, von: string): Promise<{ post_id: number; id: number; neu: boolean }> {
  await ensureSocialTabellen();
  const p = ((await sqlPool`SELECT id, format, dateien FROM fiaon_social_posts WHERE extern_id = ${externId}`) as any[])[0];
  if (!p) throw nein(404, "Diesen Post gibt es nicht.", "NICHT_GEFUNDEN");
  if (p.format !== "reel") throw nein(400, "Eine kleine Filmfassung gibt es nur für Reels.", "UNGUELTIG");
  const eintrag = (Array.isArray(p.dateien) ? p.dateien : []).find((d: any) => d.rolle === "video");
  if (!eintrag) throw nein(400, "Dieses Reel hat keinen Film.", "UNGUELTIG");
  if (inhalt.length > WEB_FILM_MAX_BYTES) throw nein(413, `Die kleine Fassung ist größer als ${WEB_FILM_MAX_BYTES / 1024 / 1024} MB.`, "ZU_GROSS");
  const a = dateiTypAusBytes(inhalt);
  if (!a || a.mime !== "video/mp4") throw nein(400, "Die kleine Fassung muss ein MP4 sein.", "UNGUELTIG");
  if (a.moovVorne !== true) throw nein(400, "Die Anfangsdaten stehen nicht vorne (faststart fehlt).", "UNGUELTIG");
  if (!a.breite || !a.hoehe || a.breite > WEB_FILM_MAX_BREITE || a.hoehe <= a.breite) throw nein(400, `Erwartet: hochkant, höchstens ${WEB_FILM_MAX_BREITE} px breit.`, "UNGUELTIG");
  const q = Number(eintrag.datei_id);
  const o = ((await sqlPool`SELECT post_id, sekunden FROM fiaon_social_dateien WHERE id = ${q} AND variante = 'original' AND geloescht_am IS NULL`) as any[])[0];
  if (!o || Number(o.post_id) !== Number(p.id)) throw nein(400, "Das Original gehört nicht (mehr) zu diesem Reel.", "UNGUELTIG");
  if (o.sekunden != null && a.sekunden != null && Math.abs(Number(o.sekunden) - a.sekunden) > 0.75) throw nein(400, "Die Laufzeit passt nicht zum Original.", "UNGUELTIG");
  const sha256 = createHash("sha256").update(inhalt).digest("hex");
  return sqlPool.begin(async (tx: any) => {
    await tx`SELECT pg_advisory_xact_lock(hashtext(${"social-web:" + p.id}))`;
    const da = (await tx`SELECT id FROM fiaon_social_dateien WHERE variante = 'web_loop' AND quelle_id = ${q} AND geloescht_am IS NULL LIMIT 1`) as any[];
    if (da[0]) return { post_id: Number(p.id), id: Number(da[0].id), neu: false };
    const basis = String(eintrag.dateiname || `film-${q}`).replace(/\.[a-z0-9]+$/i, "");
    const id = await dateiSchreiben(tx, { post_id: Number(p.id), pos: Number(eintrag.pos) || 1, rolle: "video", dateiname: `${basis}_web.mp4`, sha256, inhalt, analyse: a, sekunden: a.sekunden, von, variante: "web_loop", quelle_id: q });
    return { post_id: Number(p.id), id, neu: true };
  }) as Promise<{ post_id: number; id: number; neu: boolean }>;
}
