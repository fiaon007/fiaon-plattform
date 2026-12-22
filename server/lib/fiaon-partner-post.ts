// ═════════════════════════════════════════════════════════════════════
// PARTNER-POST — ABGLEICH MIT DEN POSTFÄCHERN UND ANZEIGE (E-627, 22.12.2026)
//
// Der ganze Mailwechsel mit einem Partner hängt an seiner Akte: jede Mail aus unseren Postfächern, jede Datei daran.
// Regeln (Zuordnung, Aussortieren, Text, Gespräche): shared/fiaon-partner-post.ts. Routen: server/routes/fiaon-partner-crm.ts.
//
// ── WIE DER ABGLEICH ARBEITET ─────────────────────────────────────────────
//   · Ein Partner, dessen Suchziele neu oder geändert sind (neue Akte, neuer Kontakt), wird EINMAL ganz abgesucht —
//     von selbst, ohne Zeitgrenze nach hinten. Danach reichen die letzten drei Tage.
//   · Gelesen wird nur, was über Adresse, Domäne oder Faden zu einem Partner gehört. Alles andere im Postfach bleibt ungelesen.
//   · Jede Gmail-Nachricht wird höchstens einmal gelesen (…_gesehen), auch wenn sie aussortiert wurde.
//   · Dieselbe Mail in zwei Postfächern steht einmal da (Message-ID), dieselbe Datei liegt einmal in der Datenbank (Prüfsumme).
//   · In den Postfächern ändert der Lauf nichts: kein Label, kein „gelesen“, kein Entwurf.
//   · Der Lauf hört nach der Zeitgrenze auf und macht beim nächsten Takt weiter.
// ═════════════════════════════════════════════════════════════════════
import { createHash } from "node:crypto";
import { sqlPool } from "./db-pool";
import { ensurePartnerTabellen } from "./fiaon-partner-crm";
import { berlinToday } from "./fiaon-time";
import { anhangLesen, gmailBereit, nachrichtenMitFaden, nachrichtRoh, fadenNachrichten } from "./fiaon-gmail";
import { GLOBAL_DATEI_MAX_BYTES, globalDateiTyp } from "./fiaon-global-bereich-regeln";
import {
  GELDMELDUNG, anzeigeName, aussortieren, firmenFuerMail, gespraecheBilden, istAusfuehrbar, mailAusGmail, postSuchtext, suchenAus, zieleAus, zieleKennung,
  type PostFirma, type PostMail, type PostZeile, type PostZiele,
} from "@shared/fiaon-partner-post";

/** Aus diesen Postfächern wird abgeglichen. */
export const PARTNER_POSTFAECHER = ["js@fiaon.com", "welcome@fiaon.com", "support@fiaon.com", "florentine@fiaon.com", "daniel@fiaon.com", "diana@fiaon.com"];
const OHNE = `-in:drafts -in:spam -in:trash ${GELDMELDUNG.map((d) => `-from:${d}`).join(" ")}`;
const KEIN_PARTNER = "gehört zu keinem Partner";
const MAX_MS = 8 * 60_000;

// ── Tabellen ───────────────────────────────────────────────────────────────
let bereit: Promise<void> | null = null;
/** Dieselbe DDL wie db/migrations/148_partner_post.sql — die DDL-Wache prüft vorher im Katalog. */
export function ensurePartnerPost(lauf: any = sqlPool): Promise<void> {
  if (!bereit) {
    bereit = (async () => {
      await ensurePartnerTabellen();
      await lauf`
        CREATE TABLE IF NOT EXISTS fiaon_partner_post (
          id SERIAL PRIMARY KEY,
          schluessel TEXT NOT NULL UNIQUE,
          postfach TEXT NOT NULL,
          gmail_id TEXT NOT NULL,
          faden TEXT NOT NULL,
          nachricht_id TEXT,
          bezug TEXT,
          richtung VARCHAR(4) NOT NULL,
          automatisch BOOLEAN NOT NULL DEFAULT FALSE,
          von TEXT NOT NULL,
          an TEXT,
          cc TEXT,
          betreff TEXT NOT NULL,
          am TIMESTAMPTZ NOT NULL,
          text TEXT NOT NULL DEFAULT '',
          suchtext TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await lauf`
        CREATE TABLE IF NOT EXISTS fiaon_partner_post_firmen (
          firma_id INTEGER NOT NULL REFERENCES fiaon_partner_firmen(id),
          post_id INTEGER NOT NULL REFERENCES fiaon_partner_post(id),
          PRIMARY KEY (firma_id, post_id)
        )`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_partner_post_firmen_post ON fiaon_partner_post_firmen (post_id)`;
      await lauf`
        CREATE TABLE IF NOT EXISTS fiaon_partner_post_dateien (
          pruefsumme VARCHAR(64) PRIMARY KEY,
          groesse INTEGER NOT NULL,
          mime TEXT NOT NULL,
          inhalt BYTEA NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await lauf`
        CREATE TABLE IF NOT EXISTS fiaon_partner_post_anhaenge (
          id SERIAL PRIMARY KEY,
          post_id INTEGER NOT NULL REFERENCES fiaon_partner_post(id),
          name TEXT NOT NULL,
          groesse INTEGER NOT NULL,
          pruefsumme VARCHAR(64) REFERENCES fiaon_partner_post_dateien(pruefsumme),
          hinweis TEXT
        )`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_partner_post_anhaenge_post ON fiaon_partner_post_anhaenge (post_id)`;
      await lauf`
        CREATE TABLE IF NOT EXISTS fiaon_partner_post_gesehen (
          postfach TEXT NOT NULL,
          gmail_id TEXT NOT NULL,
          faden TEXT NOT NULL,
          post_id INTEGER REFERENCES fiaon_partner_post(id),
          grund TEXT,
          am TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (postfach, gmail_id)
        )`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_partner_post_gesehen_faden ON fiaon_partner_post_gesehen (postfach, faden)`;
      await lauf`
        CREATE TABLE IF NOT EXISTS fiaon_partner_post_stand (
          firma_id INTEGER PRIMARY KEY REFERENCES fiaon_partner_firmen(id),
          ziele TEXT NOT NULL,
          ganz_am TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
    })().catch((e) => { bereit = null; throw e; });
  }
  return bereit;
}

// ── Abgleich ───────────────────────────────────────────────────────────────
export interface PostLaufErgebnis { grund?: string; ganzAbgesucht: number; offen: number; gelesen: number; neu: number; verknuepft: number; dateien: number; aussortiert: number; fehler: number; zeitAus: boolean }

async function geduldig<T>(arbeit: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try { return await arbeit(); } catch (e) {
      if (i >= 3 || !/HTTP (403|429|5\d\d)|fetch failed|ECONNRESET|ETIMEDOUT/.test(e instanceof Error ? e.message : String(e))) throw e;
      await new Promise((f) => setTimeout(f, 1500 * (i + 1) ** 2));
    }
  }
}

export async function partnerZiele(): Promise<PostZiele[]> {
  const f = (await sqlPool`SELECT id, name, email, website FROM fiaon_partner_firmen WHERE archiviert_am IS NULL ORDER BY id`) as any[];
  const k = (await sqlPool`SELECT firma_id, name, email FROM fiaon_partner_kontakte WHERE firma_id IS NOT NULL AND entfernt_am IS NULL`) as any[];
  return f.map((x): PostFirma => ({ id: Number(x.id), name: String(x.name), email: x.email, website: x.website, kontakte: k.filter((y) => Number(y.firma_id) === Number(x.id)).map((y) => ({ name: String(y.name), email: y.email })) })).map(zieleAus);
}

let laeuft = false;
/** Der Abgleich. Mit `firmaId` nur dieser Partner, und den ganz von vorn (Knopf „Jetzt abgleichen“). */
export async function partnerPostLauf(opt: { firmaId?: number; maxMs?: number } = {}): Promise<PostLaufErgebnis> {
  const erg: PostLaufErgebnis = { ganzAbgesucht: 0, offen: 0, gelesen: 0, neu: 0, verknuepft: 0, dateien: 0, aussortiert: 0, fehler: 0, zeitAus: false };
  if (!gmailBereit()) return { ...erg, grund: "Gmail-Anbindung fehlt" };
  if (laeuft) return { ...erg, grund: "Der Abgleich läuft gerade schon." };
  laeuft = true;
  try {
    await ensurePartnerPost();
    const ende = Date.now() + (opt.maxMs ?? MAX_MS);
    const zeitUm = () => Date.now() > ende;
    const ziele = await partnerZiele();
    const stand = new Map<number, string>(((await sqlPool`SELECT firma_id, ziele FROM fiaon_partner_post_stand`) as any[]).map((x) => [Number(x.firma_id), String(x.ziele)]));
    const suchbar = (z: PostZiele) => z.adressen.length + z.domaenen.length + z.namen.length > 0;

    // 1. Ganz absuchen: neue Partner und Partner mit geänderten Zielen.
    const ganz = ziele.filter((z) => suchbar(z) && (opt.firmaId ? z.id === opt.firmaId : stand.get(z.id) !== zieleKennung(z)));
    for (const z of ganz) {
      if (zeitUm()) { erg.zeitAus = true; break; }
      const vorher = erg.fehler;
      for (const postfach of PARTNER_POSTFAECHER) {
        const faeden = new Set<string>();
        for (const q of suchenAus([z])) await nebeneinander(await alleTreffer(postfach, `${q} ${OHNE}`, 20), async (n) => {
          if (!zeitUm() && await uebernehmen(postfach, n.id, n.threadId, ziele, null, erg, true)) faeden.add(n.threadId);
        });
        // Antworten von einer anderen Adresse (Ticketsystem, Kollege) stehen im selben Faden.
        await nebeneinander(Array.from(faeden), async (faden) => {
          if (zeitUm()) return;
          for (const id of await geduldig(() => fadenNachrichten(postfach, faden))) await uebernehmen(postfach, id, faden, ziele, z.id, erg, true);
        });
      }
      if (zeitUm()) { erg.zeitAus = true; break; }
      if (erg.fehler > vorher) continue; // beim nächsten Takt noch einmal, statt eine Lücke als „fertig“ zu führen
      await sqlPool`INSERT INTO fiaon_partner_post_stand (firma_id, ziele, ganz_am) VALUES (${z.id}, ${zieleKennung(z)}, NOW())
                    ON CONFLICT (firma_id) DO UPDATE SET ziele = EXCLUDED.ziele, ganz_am = NOW()`;
      erg.ganzAbgesucht++;
    }
    erg.offen = ganz.length - erg.ganzAbgesucht;
    if (opt.firmaId || erg.zeitAus) return erg;

    // 2. Neues der letzten drei Tage: über die Adressen und über die Fäden, die schon an einem Partner hängen.
    const suchen = suchenAus(ziele.filter(suchbar));
    for (const postfach of PARTNER_POSTFAECHER) {
      const bekannt = new Set<string>(((await sqlPool`SELECT DISTINCT faden FROM fiaon_partner_post_gesehen WHERE postfach = ${postfach} AND post_id IS NOT NULL`) as any[]).map((x) => String(x.faden)));
      for (const q of suchen) for (const n of await alleTreffer(postfach, `${q} newer_than:3d ${OHNE}`, 4)) {
        if (zeitUm()) { erg.zeitAus = true; return erg; }
        if (await uebernehmen(postfach, n.id, n.threadId, ziele, null, erg)) bekannt.add(n.threadId);
      }
      if (!bekannt.size) continue;
      for (const n of await alleTreffer(postfach, `newer_than:3d ${OHNE}`, 4)) {
        if (!bekannt.has(n.threadId)) continue;
        if (zeitUm()) { erg.zeitAus = true; return erg; }
        const [f] = (await sqlPool`SELECT pf.firma_id FROM fiaon_partner_post_gesehen g JOIN fiaon_partner_post_firmen pf ON pf.post_id = g.post_id
                                    WHERE g.postfach = ${postfach} AND g.faden = ${n.threadId} ORDER BY g.am DESC LIMIT 1`) as any[];
        await uebernehmen(postfach, n.id, n.threadId, ziele, f ? Number(f.firma_id) : null, erg);
      }
    }
    return erg;
  } finally { laeuft = false; }
}

/** Mehrere auf einmal, aber nie mehr als fünf: Der Pool hat zwölf Plätze, und Kunden gehen vor. */
async function nebeneinander<T>(liste: T[], arbeit: (x: T) => Promise<void>): Promise<void> {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(5, liste.length) }, async () => { while (i < liste.length) await arbeit(liste[i++]); }));
}

async function alleTreffer(postfach: string, q: string, seiten: number) {
  const aus: { id: string; threadId: string }[] = []; let weiter: string | null = null;
  for (let i = 0; i < seiten; i++) {
    const r: Awaited<ReturnType<typeof nachrichtenMitFaden>> = await geduldig(() => nachrichtenMitFaden(postfach, q, 500, weiter));
    aus.push(...r.nachrichten); weiter = r.nextPageToken;
    if (!weiter) break;
  }
  return aus;
}

/** Eine Nachricht übernehmen (oder nur verknüpfen). true = hängt jetzt an mindestens einem Partner. */
async function uebernehmen(postfach: string, gmailId: string, faden: string, ziele: PostZiele[], ausFaden: number | null, erg: PostLaufErgebnis, ganz = false): Promise<boolean> {
  try {
    const [g] = (await sqlPool`SELECT g.post_id, g.grund, p.von, p.an, p.cc, p.betreff, p.text FROM fiaon_partner_post_gesehen g LEFT JOIN fiaon_partner_post p ON p.id = g.post_id
                                WHERE g.postfach = ${postfach} AND g.gmail_id = ${gmailId}`) as any[];
    // Beim ganzen Absuchen zählt „gehört zu keinem Partner“ nicht mehr: Vielleicht ist genau dieser Partner seitdem neu.
    if (g && !g.post_id && !(ganz && g.grund === KEIN_PARTNER)) return false;
    if (g?.post_id) {
      const firmen = new Set(firmenFuerMail({ von: g.von, an: g.an ?? "", cc: g.cc ?? "", betreff: g.betreff, text: g.text }, ziele));
      if (ausFaden) firmen.add(ausFaden);
      erg.verknuepft += await verknuepfen(Number(g.post_id), Array.from(firmen));
      return firmen.size > 0;
    }
    const m = mailAusGmail(await geduldig(() => nachrichtRoh(postfach, gmailId)));
    erg.gelesen++;
    if (m.labels.some((l) => l === "DRAFT" || l === "SPAM" || l === "TRASH")) return false;
    const firmen = new Set(firmenFuerMail(m, ziele));
    if (ausFaden) firmen.add(ausFaden);
    const grund = aussortieren(m) ?? (firmen.size ? null : KEIN_PARTNER);
    if (grund) {
      erg.aussortiert++;
      await sqlPool`INSERT INTO fiaon_partner_post_gesehen (postfach, gmail_id, faden, grund) VALUES (${postfach}, ${gmailId}, ${m.fadenId || faden}, ${grund}) ON CONFLICT DO NOTHING`;
      return false;
    }
    await speichern(postfach, m, Array.from(firmen), erg);
    return true;
  } catch (e) {
    erg.fehler++;
    console.error(`[PARTNER-POST] ${postfach} ${gmailId}:`, e instanceof Error ? e.message : e);
    return false;
  }
}

async function verknuepfen(postId: number, firmen: number[], lauf: any = sqlPool): Promise<number> {
  let neu = 0;
  for (const f of firmen) neu += ((await lauf`INSERT INTO fiaon_partner_post_firmen (firma_id, post_id) VALUES (${f}, ${postId}) ON CONFLICT DO NOTHING RETURNING post_id`) as any[]).length;
  return neu;
}

async function speichern(postfach: string, m: PostMail, firmen: number[], erg: PostLaufErgebnis): Promise<void> {
  const schluessel = m.nachrichtId ?? `${postfach}:${m.gmailId}`;
  const [da] = (await sqlPool`SELECT id FROM fiaon_partner_post WHERE schluessel = ${schluessel}`) as any[];
  // Dateien holen, BEVOR geschrieben wird: keine offene Transaktion, während Gmail antwortet.
  const dateien: { name: string; groesse: number; hinweis: string | null; pruefsumme: string | null; mime: string; inhalt: Buffer | null }[] = [];
  if (!da) for (const a of m.anhaenge) {
    const nur = (hinweis: string) => dateien.push({ name: a.name, groesse: a.groesse, hinweis, pruefsumme: null, mime: "", inhalt: null });
    if (istAusfuehrbar(a.name)) { nur("Aus Sicherheitsgründen nicht gespeichert"); continue; }
    if (a.groesse > GLOBAL_DATEI_MAX_BYTES * 2) { nur("Zu groß — in Gmail öffnen"); continue; }
    const inhalt = await geduldig(() => anhangLesen(postfach, m.gmailId, a.attachmentId));
    if (!inhalt.length) { nur("Leere Datei"); continue; }
    dateien.push({ name: a.name, groesse: inhalt.length, hinweis: null, pruefsumme: createHash("sha256").update(inhalt).digest("hex"), mime: globalDateiTyp(inhalt)?.mime ?? "application/octet-stream", inhalt });
  }
  await sqlPool.begin(async (tx: any) => {
    let id = da ? Number(da.id) : 0;
    if (!id) {
      const [neu] = (await tx`
        INSERT INTO fiaon_partner_post (schluessel, postfach, gmail_id, faden, nachricht_id, bezug, richtung, automatisch, von, an, cc, betreff, am, text, suchtext)
        VALUES (${schluessel}, ${postfach}, ${m.gmailId}, ${m.fadenId}, ${m.nachrichtId}, ${m.bezug.join(" ") || null}, ${m.richtung}, ${m.automatisch}, ${ohneNull(m.von)}, ${ohneNull(m.an)}, ${ohneNull(m.cc)},
          ${ohneNull(m.betreff)}, ${m.am.toISOString()}, ${ohneNull(m.text)}, ${postSuchtext(m)})
        ON CONFLICT (schluessel) DO NOTHING RETURNING id`) as any[];
      if (neu) {
        id = Number(neu.id); erg.neu++;
        for (const d of dateien) {
          if (d.inhalt) await tx`INSERT INTO fiaon_partner_post_dateien (pruefsumme, groesse, mime, inhalt) VALUES (${d.pruefsumme}, ${d.groesse}, ${d.mime}, ${d.inhalt}) ON CONFLICT DO NOTHING`;
          await tx`INSERT INTO fiaon_partner_post_anhaenge (post_id, name, groesse, pruefsumme, hinweis) VALUES (${id}, ${ohneNull(d.name).slice(0, 200)}, ${d.groesse}, ${d.pruefsumme}, ${d.hinweis})`;
          if (d.inhalt) erg.dateien++;
        }
      } else id = Number(((await tx`SELECT id FROM fiaon_partner_post WHERE schluessel = ${schluessel}`) as any[])[0].id);
    }
    erg.verknuepft += await verknuepfen(id, firmen, tx);
    await tx`INSERT INTO fiaon_partner_post_gesehen (postfach, gmail_id, faden, post_id) VALUES (${postfach}, ${m.gmailId}, ${m.fadenId}, ${id})
              ON CONFLICT (postfach, gmail_id) DO UPDATE SET post_id = EXCLUDED.post_id, grund = NULL`;
  });
}
/** Postgres nimmt das Null-Zeichen nicht an. */
const ohneNull = (s: string) => s.replace(/\u0000/g, "");

// ── Anzeige ────────────────────────────────────────────────────────────────
export interface PostDatei { id: number; name: string; groesse: number; hinweis: string | null; ansehbar: boolean }
export interface PostMailSicht { id: number; von: string; an: string; cc: string; am: string; richtung: "ein" | "aus"; text: string; dateien: PostDatei[]; gmail: string }
export interface PostGespraechSicht { id: number; betreff: string; anzahl: number; dateien: number; automatisch: boolean; letzteAm: string; letzteVon: string; letzteRichtung: "ein" | "aus"; anfang: string }
export interface PostUebersicht {
  gespraeche: PostGespraechSicht[]; mails: number; dateien: (PostDatei & { am: string; von: string; gespraech: number })[];
  abgeglichenAm: string | null; ziele: string[]; laeuft: boolean; bereit: boolean;
}

type Zeile = PostZeile & { an: string; cc: string; postfach: string; anfang: string };
async function zeilenLesen(firmaId: number): Promise<Zeile[]> {
  return ((await sqlPool`
    SELECT p.id, p.postfach, p.faden, p.nachricht_id, p.bezug, p.am, p.richtung, p.automatisch, p.von, p.an, p.cc, p.betreff, LEFT(p.text, 260) AS anfang
      FROM fiaon_partner_post p JOIN fiaon_partner_post_firmen f ON f.post_id = p.id WHERE f.firma_id = ${firmaId} ORDER BY p.am DESC LIMIT 2000`) as any[]).map((x) => ({
    id: Number(x.id), postfach: x.postfach, faden: `${x.postfach}:${x.faden}`, nachrichtId: x.nachricht_id ?? null, bezug: String(x.bezug ?? "").split(" ").filter(Boolean), am: new Date(x.am).toISOString(),
    richtung: x.richtung, automatisch: !!x.automatisch, von: x.von, an: x.an ?? "", cc: x.cc ?? "", betreff: x.betreff, anfang: String(x.anfang ?? "").replace(/\s+/g, " ").trim(),
  }));
}
async function dateienLesen(postIds: number[]) {
  if (!postIds.length) return [];
  return (await sqlPool`SELECT a.id, a.post_id, a.name, a.groesse, a.hinweis, a.pruefsumme, d.mime FROM fiaon_partner_post_anhaenge a LEFT JOIN fiaon_partner_post_dateien d ON d.pruefsumme = a.pruefsumme
                         WHERE a.post_id = ANY(${postIds}) ORDER BY a.id`) as any[];
}
const dateiSicht = (d: any): PostDatei => ({ id: Number(d.id), name: d.name, groesse: Number(d.groesse), hinweis: d.hinweis ?? null, ansehbar: /^(application\/pdf|image\/(jpeg|png))$/.test(d.mime ?? "") });

export async function postUebersicht(firmaId: number): Promise<PostUebersicht> {
  await ensurePartnerPost();
  const zeilen = await zeilenLesen(firmaId);
  const gespraeche = gespraecheBilden(zeilen);
  const roh = await dateienLesen(zeilen.map((z) => z.id));
  const [st] = (await sqlPool`SELECT ganz_am FROM fiaon_partner_post_stand WHERE firma_id = ${firmaId}`) as any[];
  const ziel = (await partnerZiele()).find((z) => z.id === firmaId);
  // Dieselbe Datei hängt oft an mehreren Mails (Antwort mit Anhang): in der Liste einmal, mit der ersten Fundstelle.
  const gesehen = new Set<string>(); const dateien: PostUebersicht["dateien"] = [];
  for (const g of [...gespraeche].reverse()) for (const m of g.mails) for (const d of roh.filter((x) => Number(x.post_id) === m.id)) {
    if (d.pruefsumme && gesehen.has(d.pruefsumme)) continue;
    if (d.pruefsumme) gesehen.add(d.pruefsumme);
    dateien.push({ ...dateiSicht(d), am: m.am, von: m.von, gespraech: g.id });
  }
  dateien.sort((a, b) => (a.am < b.am ? 1 : -1));
  return {
    gespraeche: gespraeche.map((g) => ({
      id: g.id, betreff: g.betreff, anzahl: g.mails.length, dateien: roh.filter((d) => g.mails.some((m) => m.id === Number(d.post_id))).length, automatisch: g.automatisch,
      letzteAm: g.letzte.am, letzteVon: g.letzte.von, letzteRichtung: g.letzte.richtung, anfang: g.letzte.anfang,
    })),
    mails: zeilen.length, dateien, abgeglichenAm: st ? new Date(st.ganz_am).toISOString() : null, ziele: ziel ? [...ziel.adressen, ...ziel.domaenen] : [], laeuft, bereit: gmailBereit(),
  };
}

/** Ein ganzes Gespräch (älteste Mail zuerst), gefunden über irgendeine seiner Mails. */
export async function postGespraech(firmaId: number, postId: number): Promise<{ id: number; betreff: string; mails: PostMailSicht[] } | null> {
  await ensurePartnerPost();
  const g = gespraecheBilden(await zeilenLesen(firmaId)).find((x) => x.mails.some((m) => m.id === postId));
  if (!g) return null;
  const ids = g.mails.map((m) => m.id);
  const texte = new Map<number, string>(((await sqlPool`SELECT id, text FROM fiaon_partner_post WHERE id = ANY(${ids})`) as any[]).map((x) => [Number(x.id), String(x.text)]));
  const roh = await dateienLesen(ids);
  return {
    id: g.id, betreff: g.betreff,
    mails: g.mails.map((m) => ({
      id: m.id, von: m.von, an: m.an, cc: m.cc, am: m.am, richtung: m.richtung, text: texte.get(m.id) ?? "", dateien: roh.filter((d) => Number(d.post_id) === m.id).map(dateiSicht),
      gmail: `https://mail.google.com/mail/?authuser=${encodeURIComponent(m.postfach)}#all/${m.faden.split(":")[1]}`,
    })),
  };
}

export async function postDatei(id: number): Promise<{ name: string; mime: string; inhalt: Buffer } | null> {
  await ensurePartnerPost();
  const [d] = (await sqlPool`SELECT a.name, d.mime, d.inhalt FROM fiaon_partner_post_anhaenge a JOIN fiaon_partner_post_dateien d ON d.pruefsumme = a.pruefsumme
                              JOIN fiaon_partner_post_firmen f ON f.post_id = a.post_id WHERE a.id = ${id} LIMIT 1`) as any[];
  return d ? { name: String(d.name), mime: String(d.mime), inhalt: Buffer.from(d.inhalt) } : null;
}

/** Je Partner: wie viele Mails und die letzte, die kein Automat schrieb. Für die Liste und den Kopf der Akte. */
export async function postLetzte(firmaIds?: number[]): Promise<Map<number, { anzahl: number; dateien: number; am: string; betreff: string; von: string; richtung: "ein" | "aus"; anfang: string }>> {
  await ensurePartnerPost();
  const z = (await sqlPool`
    SELECT DISTINCT ON (f.firma_id) f.firma_id, p.am, p.betreff, p.von, p.richtung, LEFT(p.text, 700) AS anfang, COUNT(*) OVER (PARTITION BY f.firma_id)::int AS anzahl,
           (SELECT COUNT(DISTINCT COALESCE(a.pruefsumme, a.id::text))::int FROM fiaon_partner_post_firmen y JOIN fiaon_partner_post_anhaenge a ON a.post_id = y.post_id WHERE y.firma_id = f.firma_id) AS dateien
      FROM fiaon_partner_post_firmen f JOIN fiaon_partner_post p ON p.id = f.post_id
     WHERE ${firmaIds ? sqlPool`f.firma_id = ANY(${firmaIds})` : sqlPool`TRUE`}
     ORDER BY f.firma_id, (p.automatisch AND p.richtung = 'ein') ASC, p.am DESC`) as any[];
  return new Map(z.map((x) => [Number(x.firma_id), { anzahl: Number(x.anzahl), dateien: Number(x.dateien), am: new Date(x.am).toISOString(), betreff: String(x.betreff), von: String(x.von), richtung: x.richtung, anfang: String(x.anfang ?? "") }]));
}
/** Partner, in deren Mails ALLE Suchwörter vorkommen (je Wort genügt irgendeine Mail). */
export async function postTreffer(muster: string[]): Promise<Map<number, string>> {
  await ensurePartnerPost();
  if (!muster.length) return new Map();
  let bed = sqlPool`TRUE`;
  for (const m of muster) bed = sqlPool`${bed} AND EXISTS (SELECT 1 FROM fiaon_partner_post_firmen y JOIN fiaon_partner_post q ON q.id = y.post_id WHERE y.firma_id = f.firma_id AND q.suchtext LIKE ${m})`;
  const z = (await sqlPool`SELECT DISTINCT ON (f.firma_id) f.firma_id, p.betreff FROM fiaon_partner_post_firmen f JOIN fiaon_partner_post p ON p.id = f.post_id
                            WHERE p.suchtext LIKE ${muster[0]} AND ${bed} ORDER BY f.firma_id, p.am DESC`) as any[];
  return new Map(z.map((x) => [Number(x.firma_id), String(x.betreff)]));
}

/** Die Partnerliste mit der Post zusammenführen: Ist die letzte Mail jünger als der letzte Eintrag, steht sie in der Zeile. */
export function listeMitPost<T extends { id: number; status: string; angelegtAm: string | null; letzteAktivitaet: { am: string; typ: string; titel: string } | null }>(firmen: T[], letzte: Awaited<ReturnType<typeof postLetzte>>): T[] {
  const tag = (f: T) => [f.letzteAktivitaet?.am ?? "", f.angelegtAm ?? ""].sort().pop()!;
  return firmen.map((f) => {
    const m = letzte.get(f.id); const am = m ? berlinToday(new Date(m.am)) : "";
    return m && am > (f.letzteAktivitaet?.am ?? "") ? { ...f, letzteAktivitaet: { am, typ: "email", titel: `${m.richtung === "aus" ? "Wir" : anzeigeName(m.von)}: ${m.betreff}` } } : f;
  }).sort((a, b) => Number(a.status === "beendet") - Number(b.status === "beendet") || (tag(a) < tag(b) ? 1 : tag(a) > tag(b) ? -1 : b.id - a.id));
}
