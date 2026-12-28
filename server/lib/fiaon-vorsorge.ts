// ═══════════════════════════════════════════════════════════════════════════
// FIAON — „IHR VORSORGE-ÜBERBLICK“: SEITE, KARTE UND SELBSTBUCHUNG (E-487 (09.11.2026))
//
// Regeln und Texte: shared/fiaon-vorsorge.ts · Lieferstrecke (Kern, Übermittlung, Bestätigung): server/lib/fiaon-koop-lieferung.ts
// Die Mail an die Kunden (Kreis, Takt, Freigabe im Mailwerk): server/lib/fiaon-vorsorge-einladung.ts
//
// ── DIE ZWEI TÜREN ZUM SELBEN WEG ─────────────────────────────────────────
//   · Kundenbereich /app › Heute (angemeldet, requireKunde) — die Karte PartnerGespraechKarte
//   · persönlicher Link /gespraech/<personId>.<ablauf>.<signatur> (E-617; /vorsorge/… gilt weiter) (ohne Anmeldung, 30 Tage, noindex, gedrosselt) — der Knopf
//     in Maras Mail. Muster terminTokenErzeugen/terminTokenPruefen (fiaon-termine.ts) mit EIGENEM Präfix „vorsorge.“ im
//     signierten Text: Ein Termin-Link öffnet hier nichts und umgekehrt.
// Beide lesen vorsorgeLage und buchen über vorsorgeBuchen → koopKontaktAnlegen mit Kanal „kundenbereich“, IP und
// Browser-Kennung. Danach wie in der Akte: koopUebermitteln (Mail an den Partner) und koopKundeBestaetigen.
//
// ── WAS NIE PASSIERT ──────────────────────────────────────────────────────
//   · Keine Finanzdaten auf der Seite. An den Partner gehen nur Name, Kontakt, Themen, Termin und die Nachricht, die der Kunde
//     selbst schreibt (E-617) — alles steht im Wortlaut der Einwilligung.
//   · Kein Kästchen ist vorangekreuzt; ohne „einwilligung: true“ vom Kunden entsteht nichts.
//   · Die Sperren von koopKandidat gelten (Werbesperre, Vertriebssperre, Global, AT/CH, minderjährig, Test, ohne Kontakt);
//     dazu: nur Kunden mit bezahltem Stufenpaket. Ein Kunde liest nie einen Satz für Mitarbeiter (vorsorgeFehlerText).
//   · Die Vorschau aus dem Chefbüro (Link „v.<ablauf>.<signatur>“, 7 Tage) zeigt den echten Partner, speichert nichts.
// DATENSCHUTZ: Das Repo ist öffentlich (E-242) — hier stehen KEINE Partner- oder Kundendaten.
// ═══════════════════════════════════════════════════════════════════════════
import { createHmac, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { sqlPool } from "./db-pool";
import { absoluteUrl } from "../fiaon-base-url";
import { formatBerlin } from "./fiaon-time";
import { produktkategorieSql } from "@shared/fiaon-produktkategorie";
import { koopTerminArtText } from "@shared/fiaon-koop-lieferung";
import { gespraechGoogleLink, gespraechTelefonMaske, gespraechThemenAus, gespraechThemenFuer, gespraechThemenText, GESPRAECH_THEMEN } from "@shared/fiaon-partner-gespraech";
import {
  VORSORGE_FASSUNG, VORSORGE_SEITE_SCHALTER, VORSORGE_TEXTE, vorsorgeFehlerText,
  type VorsorgeLage, type VorsorgePartner, type VorsorgeStand, type VorsorgeTermin,
} from "@shared/fiaon-vorsorge";
import {
  ensureKoopTabellen, koopKandidat, koopVorsorgePartner, koopLieferStand, koopFreieTermine, koopKontaktAnlegen,
  koopWiderruf, koopInteresseVermerken, koopSchalterAus, koopOffenerTermin, type KoopSperrCode,
} from "./fiaon-koop-lieferung";
import { koopDatenAus } from "./fiaon-global-angebot-koop";
import { angebotLesen, type AngebotZeile } from "./fiaon-global-angebot";
import { gespraechProfil, terminIcsPfad, terminVerschieben, terminWorte } from "./fiaon-partner-gespraech";

export type VorsorgeQuelle = "link" | "kundenbereich";
export type VorsorgeKontext = "karte" | "seite";

function json<T>(v: unknown, leer: T): T {
  if (v && typeof v === "object" && !Buffer.isBuffer(v)) return v as T;
  try { const x = JSON.parse(String(v ?? "")); return (typeof x === "string" ? JSON.parse(x) : x) as T; } catch { return leer; }
}

// ═══════════════════════════════════════════════════════════════════════════
// DER PERSÖNLICHE LINK — signiert, 30 Tage, eigenes Präfix
// ═══════════════════════════════════════════════════════════════════════════
export const VORSORGE_LINK_TAGE = 30;
const TOKEN_TTL_MS = VORSORGE_LINK_TAGE * 24 * 60 * 60 * 1000;
const VORSCHAU_TTL_MS = 7 * 24 * 60 * 60 * 1000;
function geheimnis(): string {
  return process.env.SESSION_SECRET || process.env.MAKE_WEBHOOK_URL || "fiaon-dev-invoice-secret";
}
function signatur(inhalt: string): string {
  return createHmac("sha256", geheimnis()).update(inhalt).digest("hex").slice(0, 32);
}
/** `personId.ablauf.signatur` — signiert wird „vorsorge.<personId>.<ablauf>“ (ein Termin-Token signiert „termin.…“). */
export function vorsorgeTokenErzeugen(personId: number, ttlMs = TOKEN_TTL_MS, jetzt = Date.now()): string {
  const exp = jetzt + ttlMs;
  return `${personId}.${exp}.${signatur(`vorsorge.${personId}.${exp}`)}`;
}
export type VorsorgeToken = { art: "person"; personId: number; abgelaufen: boolean } | { art: "vorschau"; abgelaufen: boolean };
/** Prüft einen Link. null = gefälscht, fremd oder kaputt; sonst Person (oder Vorschau) und ob er abgelaufen ist. */
export function vorsorgeTokenPruefen(token: unknown, jetzt = Date.now()): VorsorgeToken | null {
  const teile = String(token ?? "").split(".");
  if (teile.length !== 3) return null;
  const [kopf, ablauf, sig] = teile;
  if (!/^\d{10,16}$/.test(ablauf) || !/^[0-9a-f]{32}$/.test(sig)) return null;
  const exp = Number(ablauf);
  const vorschau = kopf === "v";
  const personId = Number(kopf);
  if (!vorschau && !(/^\d{1,10}$/.test(kopf) && Number.isInteger(personId) && personId > 0)) return null;
  const erwartet = Buffer.from(signatur(vorschau ? `vorsorge-vorschau.${exp}` : `vorsorge.${personId}.${exp}`));
  const gegeben = Buffer.from(sig);
  if (erwartet.length !== gegeben.length || !timingSafeEqual(erwartet, gegeben)) return null;
  return vorschau ? { art: "vorschau", abgelaufen: exp < jetzt } : { art: "person", personId, abgelaufen: exp < jetzt };
}
/** Der Knopf in Maras Mail. */
export function vorsorgeLink(personId: number): string {
  return absoluteUrl(`/gespraech/${vorsorgeTokenErzeugen(personId)}`);
}
/** Die Vorschau für Chefbüro und Prüfversand: echter Partner, „Max Mustermann“, nichts wird gespeichert (7 Tage). */
export function vorsorgeVorschauLink(jetzt = Date.now()): string {
  const exp = jetzt + VORSCHAU_TTL_MS;
  return absoluteUrl(`/gespraech/v.${exp}.${signatur(`vorsorge-vorschau.${exp}`)}`);
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE TABELLE (db/migrations/132_vorsorge_ueberblick.sql — beim ersten Gebrauch, falls sie fehlt)
// ═══════════════════════════════════════════════════════════════════════════
let bereit: Promise<void> | null = null;
export function ensureVorsorgeTabellen(): Promise<void> {
  if (!bereit) {
    bereit = (async () => {
      await ensureKoopTabellen();
      const [r] = (await sqlPool`SELECT to_regclass('public.fiaon_vorsorge_ueberblick') AS t`) as any[];
      if (!r?.t) {
        const sql = readFileSync(path.resolve(process.cwd(), "db", "migrations", "132_vorsorge_ueberblick.sql"), "utf8");
        await sqlPool.begin(async (tx: any) => {
          await tx`SET LOCAL lock_timeout = '3s'`;
          await tx.unsafe(sql);
        });
      }
    })().catch((e) => { bereit = null; throw e; });
  }
  return bereit;
}

/** Eintrag im Verlauf der Akte (an der jüngsten, bezahlten Bestellzeile — ohne Bestellzeile kein Eintrag). */
async function verlaufNotiz(personId: number, notiz: string): Promise<void> {
  try {
    const [a] = (await sqlPool`SELECT ref FROM fiaon_applications WHERE person_id = ${personId} AND merged_into IS NULL ORDER BY (payment_status = 'paid') DESC, created_at DESC LIMIT 1`) as any[];
    if (!a?.ref) return;
    await sqlPool`INSERT INTO fiaon_contact_log (ref, person_id, agent_id, agent_name, type, note) VALUES (${String(a.ref)}, ${personId}, NULL, 'System', 'system', ${notiz})`;
  } catch (e) { console.error("[VORSORGE] Verlauf der Akte:", e); }
}

// ═══════════════════════════════════════════════════════════════════════════
// DER ÜBERBLICK — FIAONs eigene Leistung: nur das Thema
// ═══════════════════════════════════════════════════════════════════════════
/** jsonb kann doppelt verpackt als Text ankommen (E-238/E-460) — beides lesen. */
function themenListe(v: unknown): string[] {
  let x: unknown = v;
  for (let i = 0; i < 2 && typeof x === "string"; i++) { try { x = JSON.parse(x); } catch { return []; } }
  return Array.isArray(x) ? x.map((t) => String(t ?? "")).filter(Boolean) : [];
}
export async function ueberblickLesen(personId: number): Promise<{ themen: string[]; am: string | null }> {
  await ensureVorsorgeTabellen();
  const [r] = (await sqlPool`SELECT themen, gespeichert_am FROM fiaon_vorsorge_ueberblick WHERE person_id = ${personId}`) as any[];
  return { themen: themenListe(r?.themen), am: r?.gespeichert_am ? new Date(r.gespeichert_am).toISOString() : null };
}
/** Speichert die Auswahl (nur Themen aus `erlaubt`). Eine Änderung steht im Verlauf der Akte — für den Betreuer. */
export async function ueberblickSpeichern(personId: number, themenRoh: unknown, erlaubt: typeof GESPRAECH_THEMEN, quelle: VorsorgeQuelle): Promise<{ themen: string[]; geaendert: boolean }> {
  await ensureVorsorgeTabellen();
  const themen = gespraechThemenAus(themenRoh, erlaubt);
  const alt = await ueberblickLesen(personId);
  const geaendert = alt.am === null || alt.themen.join("|") !== themen.join("|");
  await sqlPool`
    INSERT INTO fiaon_vorsorge_ueberblick (person_id, themen, quelle, gespeichert_am, geaendert_am)
    VALUES (${personId}, ${sqlPool.json(themen as any)}, ${quelle}, NOW(), NOW())
    ON CONFLICT (person_id) DO UPDATE SET themen = EXCLUDED.themen, quelle = EXCLUDED.quelle, gespeichert_am = NOW(), geaendert_am = NOW()`;
  if (geaendert) {
    await verlaufNotiz(personId, `Themen für das Partner-Gespräch ${themen.length ? `gemerkt: ${gespraechThemenText(themen)}` : "geleert"} (${quelle === "link" ? "über den persönlichen Link aus der E-Mail" : "im Kundenbereich"}). FIAON fragt nur das Thema — keine Empfehlung.`);
  }
  return { themen, geaendert };
}
/** Der persönliche Link wurde geöffnet (Trichter im Mailwerk). Nie für die Vorschau. */
export async function vorsorgeLinkGeoeffnet(personId: number): Promise<void> {
  await ensureVorsorgeTabellen();
  await sqlPool`
    INSERT INTO fiaon_vorsorge_ueberblick (person_id, link_geoeffnet_am, link_aufrufe) VALUES (${personId}, NOW(), 1)
    ON CONFLICT (person_id) DO UPDATE SET link_geoeffnet_am = COALESCE(fiaon_vorsorge_ueberblick.link_geoeffnet_am, NOW()),
           link_aufrufe = fiaon_vorsorge_ueberblick.link_aufrufe + 1, geaendert_am = NOW()`;
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE LAGE — was Seite und Karte zeigen
// ═══════════════════════════════════════════════════════════════════════════
/** Ein bezahltes Stufenpaket (nicht erstattet, nicht gelöscht) — die Selbstbuchung ist eine Leistung für Kunden. */
export async function hatBezahltesPaket(personId: number): Promise<boolean> {
  const [r] = (await sqlPool.unsafe(`
    SELECT 1 AS ja FROM fiaon_applications a
     WHERE a.person_id = $1 AND a.merged_into IS NULL AND a.payment_status = 'paid' AND a.refunded_at IS NULL AND a.gdpr_deleted_at IS NULL
       AND ${produktkategorieSql("a")} = 'konto'
     LIMIT 1`, [personId])) as any[];
  return !!r;
}

/**
 * E-655 (28.12.2026): Wer über den persönlichen Link buchen darf — Kunden mit bezahltem Paket und jeder, dem wir die Einladung wirklich
 * geschickt haben (auch ohne Paket). Die Karte im Kundenbereich bleibt den zahlenden Kunden.
 */
export async function darfTerminseite(personId: number, kontext: VorsorgeKontext): Promise<boolean> {
  if (await hatBezahltesPaket(personId)) return true;
  if (kontext === "karte") return false;
  const [r] = (await sqlPool`
    SELECT 1 AS ja FROM fiaon_mail_log WHERE person_id = ${personId} AND event IN ('vorsorge_ueberblick', 'vorsorge_bonitaet') AND status = 'versandt' AND COALESCE(art, 'echt') = 'echt' LIMIT 1`) as any[];
  return !!r;
}

/** E-617: Ist die Terminseite für Kunden geöffnet? Nur „1“ öffnet; fehlt die Zeile oder klemmt das Lesen, bleibt sie zu. */
export async function vorsorgeSeiteOffen(): Promise<boolean> {
  try {
    const [r] = (await sqlPool`SELECT value FROM fiaon_settings WHERE key = ${VORSORGE_SEITE_SCHALTER}`) as any[];
    return String(r?.value ?? "").trim() === "1";
  } catch { return false; }
}

/** E-617: die Themen der Terminseite, die mindestens ein aktiver Partner anbietet (ohne Partner alle). */
async function themenAusPartnern(zeilen: AngebotZeile[]): Promise<typeof GESPRAECH_THEMEN> {
  const an = new Set<string>();
  for (const z of zeilen) for (const t of gespraechThemenFuer(koopSchalterAus(z).profil)) an.add(t.key);
  return an.size ? GESPRAECH_THEMEN.filter((t) => an.has(t.key)) : GESPRAECH_THEMEN;
}

async function partnerFuerKunde(z: AngebotZeile, jetzt: Date): Promise<VorsorgePartner> {
  const d = koopDatenAus(z);
  const stand = await koopLieferStand(z, sqlPool, jetzt);
  const termine = stand.sperre ? [] : (await koopFreieTermine(z, sqlPool, jetzt)).slice(0, 400);
  const i = await gespraechProfil(z);
  return {
    angebotId: Number(z.id), profil: i.profil, rolleRoh: i.rolleRoh, verguetet: i.verguetet,
    partnerFuerText: { anrede: d.partner.anrede, vorname: d.partner.vorname, nachname: d.partner.nachname, firma: d.partner.firma },
    arten: (stand.zeiten?.arten ?? []).map((key) => ({ key, text: koopTerminArtText(key) })),
    dauerMin: stand.zeiten?.dauerMin ?? 60,
    termine,
    // „voll“ = der Partner nimmt gerade nichts an (Wunschmenge, Start-Rahmen, Ruhen) — ohne Zeiten ist es „keine Zeiten“.
    voll: !!stand.sperre && !!stand.zeiten,
    themen: gespraechThemenFuer(i.eigen).map((t) => ({ key: t.key, titel: t.titel, frage: t.frage })),
  };
}

/**
 * Der Stand des Kunden. Gutachten 09.11. (E-487 Nachbesserung): Der Termin kommt aus koopOffenerTermin — ein übermittelter Termin,
 * dessen Einwilligung widerrufen ist („Termin absagen“, „Kein Interesse“, Widerruf in der Akte, „kein Kontakt mehr“ vom Partner),
 * ist kein gebuchter Termin mehr. E-617: mit Kalender, Direktkontakt und der Möglichkeit zu verschieben.
 */
async function standLesen(personId: number, mitTermin = true): Promise<{ stand: VorsorgeStand; termin: VorsorgeTermin | null }> {
  const t = await koopOffenerTermin(personId);
  if (t) {
    if (!mitTermin) return { stand: "termin", termin: null };
    const [k] = (await sqlPool`SELECT * FROM fiaon_koop_kontakte WHERE id = ${t.id}`) as any[];
    const z = await angebotLesen({ id: Number(k.angebot_id) });
    if (!z) return { stand: "termin", termin: null };
    const i = await gespraechProfil(z);
    const beginn = new Date(k.termin_beginn); const ende = new Date(beginn.getTime() + Number(k.termin_dauer_min) * 60_000);
    return {
      stand: "termin",
      termin: {
        id: t.id, angebotId: Number(z.id), iso: beginn.toISOString(), dauerMin: Number(k.termin_dauer_min), text: formatBerlin(beginn), art: koopTerminArtText(k.termin_art), artKey: String(k.termin_art),
        themen: String(k.thema ?? ""), profil: i.profil, ics: terminIcsPfad(t.id, "kunde"), google: gespraechGoogleLink(terminWorte(k, i, "kunde", vorsorgeLink(personId)), beginn, ende),
        verschiebbar: k.status === "uebermittelt", nachricht: k.notiz ?? null, video: i.video,
      },
    };
  }
  const [e] = (await sqlPool`SELECT art, widerrufen_am FROM fiaon_koop_einwilligungen WHERE person_id = ${personId} AND art IN ('interesse', 'abgelehnt') ORDER BY erteilt_am DESC LIMIT 1`) as any[];
  if (e?.art === "abgelehnt") return { stand: "abgelehnt", termin: null };
  if (e?.art === "interesse" && !e.widerrufen_am) return { stand: "gewuenscht", termin: null };
  return { stand: "frage", termin: null };
}

/** Kundentext zu den Sperr-Kennungen von koopKandidat — nie der Satz für Mitarbeiter. */
function hinweisFuer(codes: readonly KoopSperrCode[]): string {
  if (codes.length === 1 && codes[0] === "kontakt") return VORSORGE_TEXTE.kontaktFehlt;
  if (codes.length === 1 && codes[0] === "ausland") return VORSORGE_TEXTE.nurDeutschland;
  return VORSORGE_TEXTE.nichtMoeglich;
}

/**
 * Was Seite (`seite`) und Kundenbereich-Karte (`karte`) zeigen. Die Karte bleibt wie seit E-386 still ohne aktiven Partner
 * und nach „kein Interesse“; die Seite zeigt den Überblick auch dann (der Kunde kam selbst über seinen Link).
 */
export async function vorsorgeLage(personId: number, opts: { kontext: VorsorgeKontext; jetzt?: Date }): Promise<VorsorgeLage> {
  await ensureVorsorgeTabellen();
  const jetzt = opts.jetzt ?? new Date();
  const [kandidat, ueberblick, partnerZeilen] = await Promise.all([
    koopKandidat(personId, sqlPool, jetzt), ueberblickLesen(personId), koopVorsorgePartner(jetzt),
  ]);
  const leer: VorsorgeLage = {
    ok: true, zeigen: false, buchbar: false, hinweis: VORSORGE_TEXTE.nichtMoeglich, vorschau: false,
    name: kandidat ? `${kandidat.vorname} ${kandidat.nachname}`.trim() : "", vorname: kandidat?.vorname ?? "", telefonMaske: gespraechTelefonMaske(kandidat?.telefon),
    ueberblick, partner: [], termin: null, stand: "frage", bestaetigen: kandidat?.bestaetigen ?? [], fassung: VORSORGE_FASSUNG,
    seite: opts.kontext === "karte" ? vorsorgeLink(personId).replace(/^https?:\/\/[^/]+/, "") : null,
  };
  if (!kandidat) return leer;
  const { stand, termin } = await standLesen(personId);
  // E-617: Ein stehender Termin ist immer zu sehen, zu verschieben und abzusagen — auch wenn ihn das Team am Telefon vereinbart hat
  // (ohne Stufenpaket) oder inzwischen eine Sperre dazukam. Neu buchen lässt sich dann nichts.
  const darfSeite = await darfTerminseite(personId, opts.kontext);
  const darfBuchen = darfSeite && !kandidat.sperrCodes.some((c) => c !== "kontakt");
  if (termin && !darfBuchen) {
    const seins = partnerZeilen.filter((z) => Number(z.id) === termin.angebotId);
    return { ...leer, zeigen: true, hinweis: null, stand, termin, partner: await Promise.all(seins.map((z) => partnerFuerKunde(z, jetzt))) };
  }
  if (!darfSeite) return leer;
  // E-617: Bis Justin die Seite für Kunden öffnet, zeigt sie nur einen stehenden Termin (oben) — die Karte bleibt still.
  if (!(await vorsorgeSeiteOffen())) return { ...leer, hinweis: opts.kontext === "karte" ? null : VORSORGE_TEXTE.keinPartner };
  const hart = kandidat.sperrCodes.filter((c) => c !== "kontakt");
  if (hart.length) return { ...leer, hinweis: hinweisFuer(hart) };
  if (opts.kontext === "karte" && (!partnerZeilen.length || stand === "abgelehnt")) return { ...leer, hinweis: null, stand };
  const partner: VorsorgePartner[] = [];
  for (const z of partnerZeilen) partner.push(await partnerFuerKunde(z, jetzt));
  const kontaktFehlt = kandidat.sperrCodes.includes("kontakt");
  const offen = partner.filter((p) => !p.voll && p.termine.length > 0);
  const buchbar = !kontaktFehlt && stand !== "termin" && offen.length > 0;
  const hinweis = stand === "termin" ? null
    : kontaktFehlt ? VORSORGE_TEXTE.kontaktFehlt
      : !partner.length ? VORSORGE_TEXTE.keinPartner
        : !offen.length ? (partner.some((p) => p.voll) ? VORSORGE_TEXTE.voll : VORSORGE_TEXTE.keineZeiten)
          : null;
  return { ...leer, zeigen: true, buchbar, hinweis, stand, termin, partner };
}

/** Die Vorschau (Chefbüro, Partnerbereich, Prüfversand): der echte Partner mit seinen freien Zeiten, ein erfundener Kunde, nichts gespeichert. */
export async function vorsorgeVorschauLage(jetzt = new Date()): Promise<VorsorgeLage> {
  await ensureVorsorgeTabellen();
  const zeilen = await koopVorsorgePartner(jetzt);
  const partner: VorsorgePartner[] = [];
  for (const z of zeilen) partner.push(await partnerFuerKunde(z, jetzt));
  const offen = partner.filter((p) => !p.voll && p.termine.length > 0);
  return {
    ok: true, zeigen: true, buchbar: offen.length > 0,
    hinweis: !partner.length ? VORSORGE_TEXTE.keinPartner : !offen.length ? VORSORGE_TEXTE.voll : null,
    vorschau: true, name: "Max Mustermann", vorname: "Max", telefonMaske: "•••• 4567", ueberblick: { themen: [], am: null },
    partner, termin: null, stand: "frage", bestaetigen: [], fassung: VORSORGE_FASSUNG, seite: null,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE HANDLUNGEN DES KUNDEN
// ═══════════════════════════════════════════════════════════════════════════
export interface VorsorgeMeta { quelle: VorsorgeQuelle; ip: string | null; userAgent: string | null; jetzt?: Date }
const kontextVon = (q: VorsorgeQuelle): VorsorgeKontext => (q === "link" ? "seite" : "karte");

export async function vorsorgeUeberblickSpeichern(personId: number, themenRoh: unknown, meta: VorsorgeMeta): Promise<{ ok: true; meldung: string; lage: VorsorgeLage } | { ok: false; status: number; error: string }> {
  await ensureVorsorgeTabellen();
  const jetzt = meta.jetzt ?? new Date();
  const k = await koopKandidat(personId, sqlPool, jetzt);
  if (!k || !(await darfTerminseite(personId, kontextVon(meta.quelle))) || k.sperrCodes.some((c) => c !== "kontakt")) {
    return { ok: false, status: 409, error: k ? hinweisFuer(k.sperrCodes.filter((c) => c !== "kontakt")) : VORSORGE_TEXTE.nichtMoeglich };
  }
  const erlaubt = await themenAusPartnern(await koopVorsorgePartner(jetzt));
  await ueberblickSpeichern(personId, themenRoh, erlaubt, meta.quelle);
  return { ok: true, meldung: VORSORGE_TEXTE.gespeichert, lage: await vorsorgeLage(personId, { kontext: kontextVon(meta.quelle), jetzt }) };
}

/**
 * „Termin buchen“ — derselbe Kern wie in der Akte (koopKontaktAnlegen), Kanal „kundenbereich“, IP, Browser-Kennung, keine
 * Notiz. Sperre gegen Doppelbuchung, Exklusivität und Wunschmenge prüft der Kern unter der Partner-Sperre; „je Kunde ein
 * offener Termin“ prüft er unter der Personen-Sperre (Gutachten 09.11.) — hier vorab, damit der Kunde gleich seinen Termin sieht.
 */
export async function vorsorgeBuchen(personId: number, roh: Record<string, unknown>, meta: VorsorgeMeta): Promise<{ ok: true; meldung: string; lage: VorsorgeLage } | { ok: false; status: number; error: string; lage?: VorsorgeLage }> {
  // Nur ein echtes `true` aus dem Kästchen zählt — kein „true“ als Text, kein fehlendes Feld. Vor jeder Datenbankarbeit.
  if (roh?.einwilligung !== true) return { ok: false, status: 400, error: vorsorgeFehlerText("einwilligung") };
  await ensureVorsorgeTabellen();
  const jetzt = meta.jetzt ?? new Date();
  const angebotId = Number(roh.angebotId);
  const partnerZeilen = await koopVorsorgePartner(jetzt);
  if (!partnerZeilen.some((z) => Number(z.id) === angebotId)) return { ok: false, status: 404, error: vorsorgeFehlerText("partner") };
  if (!(await darfTerminseite(personId, kontextVon(meta.quelle)))) return { ok: false, status: 409, error: VORSORGE_TEXTE.nichtMoeglich };
  if (!(await vorsorgeSeiteOffen())) return { ok: false, status: 409, error: VORSORGE_TEXTE.keinPartner };
  const k = await koopKandidat(personId, sqlPool, jetzt);
  if (!k) return { ok: false, status: 404, error: VORSORGE_TEXTE.nichtMoeglich };
  if (k.sperrCodes.length) return { ok: false, status: 409, error: hinweisFuer(k.sperrCodes) };
  // Gutachten 09.11.: Die Seite bietet „Termin buchen“ nur ohne offenen Termin an — der Server hält dieselbe Regel (zweiter Tab,
  // direkter Aufruf des Links). Der Kern prüft sie noch einmal unter der Personen-Sperre (zwei Klicks im selben Augenblick).
  if ((await standLesen(personId, false)).stand === "termin") {
    const lage = await vorsorgeLage(personId, { kontext: kontextVon(meta.quelle), jetzt }).catch(() => undefined);
    return { ok: false, status: 409, error: vorsorgeFehlerText("termin_offen"), lage };
  }
  const themen = gespraechThemenAus(roh.themen);
  const r = await koopKontaktAnlegen(personId, {
    angebotId, thema: "", themen, notiz: typeof roh.nachricht === "string" ? roh.nachricht : "", telefon: typeof roh.telefon === "string" ? roh.telefon : null, termin: String(roh.termin ?? ""), art: String(roh.art ?? ""), einwilligung: true,
    bestaetigt: Array.isArray(roh.bestaetigt) ? (roh.bestaetigt as unknown[]).map(String) : [],
    kanal: "kundenbereich", ip: meta.ip, userAgent: meta.userAgent, quelle: meta.quelle,
  }, { name: `${`${k.vorname} ${k.nachname}`.trim() || "Kunde"} (${meta.quelle === "link" ? "persönlicher Link" : "Kundenbereich"})`, agentId: null }, jetzt);
  if (!r.ok) {
    const lage = await vorsorgeLage(personId, { kontext: kontextVon(meta.quelle), jetzt }).catch(() => undefined);
    return { ok: false, status: r.status, error: vorsorgeFehlerText(r.code, k.bestaetigen), lage };
  }
  // Das gebuchte Thema gehört zum Überblick; eine offene Aufgabe „Kunde wünscht ein Gespräch“ hat sich erledigt.
  await ueberblickSpeichern(personId, themen, await themenAusPartnern(partnerZeilen), meta.quelle).catch((e) => console.error("[VORSORGE] Themen merken:", e));
  await rueckrufAuftraegeSchliessen(personId, meta.quelle);
  return { ok: true, meldung: r.meldung, lage: await vorsorgeLage(personId, { kontext: kontextVon(meta.quelle), jetzt }) };
}

/**
 * Der offene Auftrag „Kunde wünscht ein Gespräch zu Vorsorge und Absicherung“ (koopInteresseVermerken) hat sich mit der
 * Selbstbuchung erledigt. Gutachten 09.11.: über DEN einen Weg (auftragErledigen, fiaon-auftraege.ts) — Art „auto“, von „System“,
 * mit Ereignis und Eintrag in der Zeitleiste. Vorher schloss ein rohes UPDATE ihn: Die Wand (Trigger fiaon_todo_status_wand)
 * schrieb dann „hand“, und die Aufgaben-Lage zählte die Buchung des Kunden als Arbeit eines Menschen.
 * Ein Fehler hier hält die Buchung nie auf.
 */
async function rueckrufAuftraegeSchliessen(personId: number, quelle: VorsorgeQuelle): Promise<void> {
  try {
    const offen = (await sqlPool`
      SELECT id FROM fiaon_betreiber_todos WHERE schluessel LIKE ${`koop:interesse:${personId}:%`} AND status <> 'erledigt'`) as any[];
    if (!offen.length) return;
    const { auftragErledigen } = await import("./fiaon-auftraege");
    const ergebnis = `Der Kunde hat den Partner-Termin selbst gebucht (${quelle === "link" ? "über den persönlichen Link aus der E-Mail" : "im Kundenbereich"}) — der Rückruf entfällt.`;
    for (const t of offen) {
      await auftragErledigen(Number(t.id), { art: "auto", von: "System", autorArt: "system", ereignis: "Kunde hat selbst gebucht", ergebnis });
    }
  } catch (e) { console.error("[VORSORGE] Aufgabe schließen:", e); }
}

/**
 * E-617: Der Kunde verschiebt seinen Termin selbst. Die Einwilligung gilt weiter (derselbe Partner, dieselben Themen); der Partner
 * erfährt die neue Zeit sofort. Nur der eigene, offene Termin.
 */
export async function vorsorgeVerschieben(personId: number, roh: Record<string, unknown>, meta: VorsorgeMeta): Promise<{ ok: true; meldung: string; lage: VorsorgeLage } | { ok: false; status: number; error: string; lage?: VorsorgeLage }> {
  await ensureVorsorgeTabellen();
  const t = await koopOffenerTermin(personId);
  const [k] = t ? (await sqlPool`SELECT angebot_id FROM fiaon_koop_kontakte WHERE id = ${t.id}`) as any[] : [];
  const z = k ? await angebotLesen({ id: Number(k.angebot_id) }) : null;
  const lage = () => vorsorgeLage(personId, { kontext: kontextVon(meta.quelle), jetzt: meta.jetzt });
  if (!t || !z) return { ok: false, status: 404, error: "Diesen Termin gibt es nicht mehr. Bitte buchen Sie einen neuen.", lage: await lage().catch(() => undefined) };
  const r = await terminVerschieben(z, t.id, { termin: roh.termin, art: roh.art }, "kunde", personId, meta.jetzt);
  if (!r.ok) return { ok: false, status: r.status, error: r.error, lage: await lage().catch(() => undefined) };
  return { ok: true, meldung: r.meldung, lage: await lage() };
}

/** „Kein Interesse“ — ein gebuchter Termin wird vorher abgesagt (Widerruf, der Partner erfährt es). */
export async function vorsorgeKeinInteresse(personId: number, name: string, meta: VorsorgeMeta): Promise<VorsorgeLage> {
  await ensureVorsorgeTabellen();
  const { stand } = await standLesen(personId, false);
  const von = `${name || "Kunde"} (${meta.quelle === "link" ? "persönlicher Link" : "Kundenbereich"})`;
  if (stand === "termin") await koopWiderruf(personId, { name: von, kanal: "kundenbereich", grund: "Kein Gespräch mehr gewünscht (Vorsorge-Überblick)" });
  await koopInteresseVermerken(personId, { ja: false, kanal: "kundenbereich", von, ip: meta.ip, userAgent: meta.userAgent });
  return vorsorgeLage(personId, { kontext: kontextVon(meta.quelle), jetzt: meta.jetzt });
}

/**
 * „Termin nicht mehr gewünscht“ — Widerruf: geplante Übermittlung zurück, der Partner erfährt es sofort.
 * Gutachten 09.11.: Nur ein OFFENER Termin wird abgesagt. Ein zweiter Klick, ein alter Tab oder ein Aufruf ohne Termin tut nichts
 * mehr — keine zweite Mail an den Partner, kein zweiter Eintrag in der Akte (koopWiderruf meldet zudem nur, was eben endete).
 */
export async function vorsorgeAbsagen(personId: number, name: string, meta: VorsorgeMeta): Promise<VorsorgeLage> {
  await ensureVorsorgeTabellen();
  if (await koopOffenerTermin(personId)) {
    await koopWiderruf(personId, {
      name: `${name || "Kunde"} (${meta.quelle === "link" ? "persönlicher Link" : "Kundenbereich"})`, kanal: "kundenbereich",
      grund: meta.quelle === "link" ? "Über den persönlichen Link: Termin nicht mehr gewünscht" : "Im Kundenbereich: Termin nicht mehr gewünscht",
    });
  }
  return vorsorgeLage(personId, { kontext: kontextVon(meta.quelle), jetzt: meta.jetzt });
}
