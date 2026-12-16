// ═══════════════════════════════════════════════════════════════════════════
// KONTAKT-SPERRE „NICHT MEHR KONTAKTIEREN“ — DIE EINE SCHREIBSTELLE (E-580 Punkt 1, 17.12.2026)
//
// Regeln und Texte: shared/fiaon-kontakt-sperre.ts. Tabelle: fiaon_kontakt_sperren (Migration 139, gleiche DDL hier).
// Nur diese Datei schreibt in die Tabelle. Gelesen wird sie von:
//   · Raum Firmen (Liste „Jetzt dran“ ohne Gesperrte, Marke an Karte/Zeile, Info-Mail gesperrt) — server/routes/fiaon-firmen.ts
//   · der Mail-Tür darfAnEmpfaenger (wie die Werbesperre) — server/lib/fiaon-mail-frequenz.ts
//   · der WhatsApp-Tür waSenden (jede Vorlage, jeder automatische Text) — server/lib/fiaon-whatsapp.ts
//   · Lead-Takt (Lead-Meldung, Erinnerungsleiter, Rückruf-Erinnerung) — server/lib/fiaon-lead-takt.ts
//   · offene Angebote (Marke, unten) — server/lib/fiaon-global-backoffice.ts
//   · Honorarrechner (Hinweis an Justin statt Angebot) und Angebots-Anlage — fiaon-global-verkauf.ts, fiaon-global-angebot*.ts
//   · „Nicht erreicht“-WhatsApp (E-580 Punkt 3) — server/lib/fiaon-mara-business.ts
// Kein Kunde wird deaktiviert oder gelöscht; Verträge, Rechnungen, Zahlungspost bleiben unberührt.
// Repo öffentlich: keine Kundendaten im Code.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import {
  sperreEingabePruefen, aufhebenEingabePruefen, sperreSchluessel, grundText, sperreSatz, aufhebenSatz,
  KONTAKT_SPERRE_QUELLEN, KONTAKT_SPERRE_WORTE, type KontaktSperreQuelle,
} from "@shared/fiaon-kontakt-sperre";

type Lauf = typeof sqlPool;

// ── Schema (gleich Migration 139) ───────────────────────────────────────────
let bereit: Promise<void> | null = null;
export function kontaktSperreBereit(lauf: Lauf = sqlPool): Promise<void> {
  if (!bereit) {
    bereit = (async () => {
      await lauf`
        CREATE TABLE IF NOT EXISTS fiaon_kontakt_sperren (
          id SERIAL PRIMARY KEY,
          person_id INTEGER,
          firma_id INTEGER,
          angebot_id INTEGER,
          email_norm TEXT,
          telefon_norm TEXT,
          name TEXT,
          grund_art TEXT NOT NULL,
          grund_text TEXT NOT NULL,
          quelle TEXT NOT NULL,
          gesetzt_am TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          gesetzt_von_id INTEGER,
          gesetzt_von_name TEXT NOT NULL,
          werbesperre_gesetzt BOOLEAN NOT NULL DEFAULT FALSE,
          vertriebssperre_gesetzt BOOLEAN NOT NULL DEFAULT FALSE,
          aufgehoben_am TIMESTAMPTZ,
          aufgehoben_von_id INTEGER,
          aufgehoben_von_name TEXT,
          aufhebe_grund TEXT
        )`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_kontakt_sperren_person_idx ON fiaon_kontakt_sperren (person_id) WHERE aufgehoben_am IS NULL AND person_id IS NOT NULL`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_kontakt_sperren_firma_idx ON fiaon_kontakt_sperren (firma_id) WHERE aufgehoben_am IS NULL AND firma_id IS NOT NULL`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_kontakt_sperren_mail_idx ON fiaon_kontakt_sperren (email_norm) WHERE aufgehoben_am IS NULL AND email_norm IS NOT NULL`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_kontakt_sperren_tel_idx ON fiaon_kontakt_sperren (telefon_norm) WHERE aufgehoben_am IS NULL AND telefon_norm IS NOT NULL`;
    })().catch((e) => { bereit = null; throw e; });
  }
  return bereit;
}

export interface KontaktSperre {
  id: number;
  personId: number | null; firmaId: number | null; angebotId: number | null;
  emailNorm: string | null; telefonNorm: string | null; name: string | null;
  grundArt: string; grundText: string; grundWort: string; quelle: string;
  gesetztAm: string; gesetztVonId: number | null; gesetztVonName: string;
  werbesperreGesetzt: boolean; vertriebssperreGesetzt: boolean;
  aufgehobenAm: string | null; aufgehobenVonName: string | null; aufhebeGrund: string | null;
  /** Die eine Zeile für die Marke: Grund, Worte, seit, von. */
  satz: string;
}

const zahl = (v: unknown): number | null => { const n = Number(v); return v != null && Number.isInteger(n) && n > 0 ? n : null; };
const iso = (v: unknown): string | null => (v ? new Date(v as any).toISOString() : null);

export function sperreAusZeile(z: any): KontaktSperre {
  const s: KontaktSperre = {
    id: Number(z.id),
    personId: zahl(z.person_id), firmaId: zahl(z.firma_id), angebotId: zahl(z.angebot_id),
    emailNorm: z.email_norm ?? null, telefonNorm: z.telefon_norm ?? null, name: z.name ?? null,
    grundArt: String(z.grund_art), grundText: String(z.grund_text), grundWort: grundText(z.grund_art), quelle: String(z.quelle),
    gesetztAm: iso(z.gesetzt_am) ?? new Date(0).toISOString(), gesetztVonId: zahl(z.gesetzt_von_id), gesetztVonName: String(z.gesetzt_von_name ?? ""),
    werbesperreGesetzt: z.werbesperre_gesetzt === true, vertriebssperreGesetzt: z.vertriebssperre_gesetzt === true,
    aufgehobenAm: iso(z.aufgehoben_am), aufgehobenVonName: z.aufgehoben_von_name ?? null, aufhebeGrund: z.aufhebe_grund ?? null,
    satz: "",
  };
  s.satz = s.aufgehobenAm
    ? aufhebenSatz({ aufgehobenAm: s.aufgehobenAm, aufgehobenVonName: s.aufgehobenVonName, aufhebeGrund: s.aufhebeGrund })
    : sperreSatz({ grundArt: s.grundArt, grundText: s.grundText, gesetztAm: s.gesetztAm, gesetztVonName: s.gesetztVonName });
  return s;
}

/** Der Kopf einer Person (Kette merged_into_person_id) — dieselbe Regel wie die Werbesperre (KOPF_SQL). */
async function kopfVon(personId: number | null, lauf: Lauf): Promise<number | null> {
  if (!personId) return null;
  const { KOPF_SQL } = await import("./fiaon-mail-frequenz");
  const [r] = (await lauf.unsafe(`SELECT ${KOPF_SQL("$1::int")} AS kopf`, [personId])) as any[];
  return zahl(r?.kopf) ?? personId;
}

// ═══════════════════════════════════════════════════════════════════════════
// LESEN
// ═══════════════════════════════════════════════════════════════════════════
export interface SperreKontakt { personId?: number | null; firmaId?: number | null; email?: unknown; telefon?: unknown }

/**
 * Die aktive Sperre zu einem Kontakt (Person samt Kopf, Firmen-Karte, Mail, Telefon) — null = keine. WIRFT bei einer Störung:
 * Der Aufrufer entscheidet (die WhatsApp-Tür hält dann an, die Mail-Tür lässt wie immer durch).
 */
export async function kontaktSperreFinden(k: SperreKontakt, lauf: Lauf = sqlPool): Promise<KontaktSperre | null> {
  const p = zahl(k.personId);
  const f = zahl(k.firmaId);
  const { emailNorm, telefonNorm } = sperreSchluessel({ email: k.email, telefon: k.telefon });
  if (!p && !f && !emailNorm && !telefonNorm) return null;
  await kontaktSperreBereit(lauf);
  const ids = p ? Array.from(new Set([p, (await kopfVon(p, lauf)) ?? p])) : [];
  const [z] = (await lauf`
    SELECT * FROM fiaon_kontakt_sperren
     WHERE aufgehoben_am IS NULL
       AND (person_id = ANY(${ids}::int[])
            OR (${f}::int IS NOT NULL AND firma_id = ${f}::int)
            OR (${emailNorm}::text IS NOT NULL AND email_norm = ${emailNorm}::text)
            OR (${telefonNorm}::text IS NOT NULL AND telefon_norm = ${telefonNorm}::text))
     ORDER BY gesetzt_am DESC LIMIT 1`) as any[];
  return z ? sperreAusZeile(z) : null;
}

/** Eine Firmen-Karte: Karte selbst, ihre Person, ihre Mail und Nummer. */
export async function kontaktSperreZurKarte(firmaId: number, lauf: Lauf = sqlPool): Promise<KontaktSperre | null> {
  const [f] = (await lauf`SELECT id, person_id, email, telefon FROM fiaon_firmen_leads WHERE id = ${firmaId}`.catch(() => [])) as any[];
  if (!f) return kontaktSperreFinden({ firmaId }, lauf);
  return kontaktSperreFinden({ firmaId, personId: f.person_id, email: f.email, telefon: f.telefon }, lauf);
}

/**
 * Für SQL-Listen: EXISTS(...) mit den Ausdrücken der äußeren Abfrage (Person, Karte, Mail, Telefon — jeder darf fehlen).
 * Vorher kontaktSperreBereit() rufen. Die Telefonnummer der äußeren Zeile wird wie gespeichert verglichen (letzte neun Ziffern).
 */
export function kontaktSperreSql(k: { person?: string; firma?: string; email?: string; telefon?: string }): string {
  const teile: string[] = [];
  if (k.person) teile.push(`ks580.person_id = (${k.person})`);
  if (k.firma) teile.push(`ks580.firma_id = (${k.firma})`);
  if (k.email) teile.push(`(ks580.email_norm IS NOT NULL AND ks580.email_norm = LOWER(TRIM(COALESCE(${k.email}, ''))))`);
  if (k.telefon) teile.push(`(ks580.telefon_norm IS NOT NULL AND ks580.telefon_norm = RIGHT(REGEXP_REPLACE(COALESCE(${k.telefon}, ''), '\\D', '', 'g'), 9))`);
  if (!teile.length) return "FALSE";
  return `EXISTS (SELECT 1 FROM fiaon_kontakt_sperren ks580 WHERE ks580.aufgehoben_am IS NULL AND (${teile.join(" OR ")}))`;
}

// ═══════════════════════════════════════════════════════════════════════════
// SETZEN
// ═══════════════════════════════════════════════════════════════════════════
export interface SperreZiel {
  personId?: number | null; firmaId?: number | null; angebotId?: number | null;
  email?: string | null; telefon?: string | null; name?: string | null;
}
type Wer = { id: number | null; name: string };
export type SetzErgebnis =
  | { ok: true; neu: boolean; sperre: KontaktSperre; meldung: string }
  | { ok: false; status: number; error: string; feld?: string };

const jsonObj = (v: unknown): any => { let o: any = v; if (typeof o === "string") { try { o = JSON.parse(o); } catch { o = null; } } return o && typeof o === "object" ? o : {}; };

/** Das Ziel vollständig machen: aus Karte, Angebot und Person die fehlenden Schlüssel holen. */
async function zielAufloesen(ein: SperreZiel, lauf: Lauf): Promise<{ ok: true; ziel: Required<SperreZiel> } | { ok: false; status: number; error: string }> {
  let personId = zahl(ein.personId); const firmaId = zahl(ein.firmaId); const angebotId = zahl(ein.angebotId);
  let email = String(ein.email ?? "").trim() || null; let telefon = String(ein.telefon ?? "").trim() || null;
  let name = String(ein.name ?? "").trim() || null;
  if (firmaId) {
    const [f] = (await lauf`SELECT person_id, email, telefon, firma, ansprechpartner FROM fiaon_firmen_leads WHERE id = ${firmaId}`) as any[];
    if (!f) return { ok: false, status: 404, error: "Diese Firma gibt es nicht." };
    personId = personId ?? zahl(f.person_id); email = email ?? (f.email || null); telefon = telefon ?? (f.telefon || null);
    name = name ?? ([f.ansprechpartner, f.firma].filter(Boolean).join(" · ") || null);
  }
  if (angebotId) {
    const [a] = (await lauf`SELECT person_id, kunde FROM fiaon_global_angebote WHERE id = ${angebotId}`) as any[];
    if (!a) return { ok: false, status: 404, error: "Dieses Angebot gibt es nicht." };
    const k = jsonObj(a.kunde);
    personId = personId ?? zahl(a.person_id); email = email ?? (k.email || null); telefon = telefon ?? (k.telefon || null);
    name = name ?? ([[k.vorname, k.nachname].filter(Boolean).join(" "), k.firma].filter(Boolean).join(" · ") || null);
  }
  if (personId) {
    const [p] = (await lauf`SELECT id, primary_email, primary_phone, first_name, last_name, company_name FROM fiaon_persons WHERE id = ${personId}`) as any[];
    if (!p) return { ok: false, status: 404, error: "Diese Person gibt es nicht." };
    email = email ?? (p.primary_email || null); telefon = telefon ?? (p.primary_phone || null);
    name = name ?? ([[p.first_name, p.last_name].filter(Boolean).join(" "), p.company_name].filter(Boolean).join(" · ") || null);
    personId = await kopfVon(personId, lauf);
  } else if (email) {
    // Nur eine Adresse (Chefbüro, Honorarrechner): gehört sie genau einem Menschen, gilt die Sperre auch an ihm.
    const { personenAnAdresse } = await import("./fiaon-mail-frequenz");
    const koepfe = Array.from(new Set(await Promise.all((await personenAnAdresse(email)).map((id) => kopfVon(id, lauf)))));
    if (koepfe.length === 1 && koepfe[0]) personId = koepfe[0];
  }
  return { ok: true, ziel: { personId, firmaId, angebotId, email, telefon, name } };
}

/** Eine Zeile in den Verlauf von Karte, Person und Angebot — wirft nie (die Sperre steht schon). */
async function verlaufSchreiben(s: KontaktSperre, text: string, wer: Wer, lauf: Lauf): Promise<void> {
  const karten = new Set<number>();
  if (s.firmaId) karten.add(s.firmaId);
  if (s.personId) {
    const zeilen = (await lauf`SELECT id FROM fiaon_firmen_leads WHERE person_id = ${s.personId}`.catch(() => [])) as any[];
    for (const z of zeilen) karten.add(Number(z.id));
  }
  for (const id of Array.from(karten)) {
    await lauf`INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
               VALUES (${id}, ${wer.id}, ${wer.name}, 'sperre', 'kontakt_sperre', ${text.slice(0, 2000)})`
      .catch((e) => console.error(`[KONTAKT-SPERRE] Verlauf der Karte ${id}:`, String(e).slice(0, 160)));
  }
  if (s.personId) {
    await lauf`
      INSERT INTO fiaon_contact_log (ref, person_id, agent_id, agent_name, type, note)
      SELECT a.ref, ${s.personId}, ${wer.id}, ${wer.name}, 'system', ${text.slice(0, 2000)}
        FROM fiaon_applications a WHERE a.person_id = ${s.personId} AND a.merged_into IS NULL
       ORDER BY a.created_at DESC LIMIT 1`.catch((e) => console.error(`[KONTAKT-SPERRE] Verlauf der Person ${s.personId}:`, String(e).slice(0, 160)));
  }
  if (s.angebotId) {
    const { verlaufAngebot } = await import("./fiaon-global-angebot");
    await verlaufAngebot(s.angebotId, wer.name, text.slice(0, 500)).catch(() => {});
  }
}

/**
 * „Nicht mehr kontaktieren“ setzen — Pflicht-Grund (Auswahl + Freitext), Datum, wer. Gibt es schon eine aktive Sperre für denselben
 * Kontakt, entsteht keine zweite (die alte bekommt nur fehlende Schlüssel dazu). An der Person (Kopf): Werbesperre über
 * werbesperreSetzen (Herkunft „mensch“, wie jeder Menschen-Weg) und Vertriebssperre — nie bei einem zahlenden Kunden.
 */
export async function kontaktSperreSetzen(
  ein: SperreZiel & { grundArt?: unknown; grundText?: unknown; quelle: KontaktSperreQuelle },
  wer: Wer, lauf: Lauf = sqlPool,
): Promise<SetzErgebnis> {
  const e = sperreEingabePruefen(ein);
  if (!e.ok) return { ok: false, status: 400, error: e.error, feld: e.feld };
  if (!(KONTAKT_SPERRE_QUELLEN as readonly string[]).includes(ein.quelle)) return { ok: false, status: 400, error: "Unbekannte Quelle." };
  await kontaktSperreBereit(lauf);
  const zr = await zielAufloesen(ein, lauf);
  if (!zr.ok) return zr;
  const z = zr.ziel;
  const { emailNorm, telefonNorm } = sperreSchluessel({ email: z.email, telefon: z.telefon });
  if (!z.personId && !z.firmaId && !emailNorm && !telefonNorm) {
    return { ok: false, status: 400, error: "Keine Person, keine Firma, keine gültige E-Mail und keine Telefonnummer — so ließe sich niemand sperren." };
  }

  const schon = await kontaktSperreFinden({ personId: z.personId, firmaId: z.firmaId, email: z.email, telefon: z.telefon }, lauf);
  if (schon) {
    const [neu] = (await lauf`
      UPDATE fiaon_kontakt_sperren SET
        person_id = COALESCE(person_id, ${z.personId}::int), firma_id = COALESCE(firma_id, ${z.firmaId}::int),
        angebot_id = COALESCE(angebot_id, ${z.angebotId}::int), email_norm = COALESCE(email_norm, ${emailNorm}::text),
        telefon_norm = COALESCE(telefon_norm, ${telefonNorm}::text), name = COALESCE(name, ${z.name}::text)
       WHERE id = ${schon.id} RETURNING *`) as any[];
    const s = sperreAusZeile(neu ?? {});
    return { ok: true, neu: false, sperre: s, meldung: `Schon gesperrt: ${s.satz}` };
  }

  // ── An der Person: Werbesperre (nur wenn noch keine stand — dann gehört sie uns) und Vertriebssperre (nie bei Zahlern) ──
  let werbe = false; let vertrieb = false;
  if (z.personId) {
    const [p] = (await lauf`SELECT werbung_gesperrt_am, COALESCE(is_blocked, FALSE) AS gesperrt FROM fiaon_persons WHERE id = ${z.personId}`) as any[];
    if (p && !p.werbung_gesperrt_am) {
      const { werbesperreSetzen } = await import("../routes/fiaon-abmelden");
      werbe = await werbesperreSetzen(z.personId, `Werbesperre durch „${KONTAKT_SPERRE_WORTE.knopf}“ (${grundText(e.grundArt)}) — ${wer.name}.`).catch(() => false);
    }
    if (p && !p.gesperrt) {
      const { istZahlenderKunde } = await import("./fiaon-kunde-aktiv");
      if (!(await istZahlenderKunde(z.personId))) {
        const r = (await lauf`
          UPDATE fiaon_persons SET is_blocked = TRUE, follow_up_date = NULL, updated_at = NOW()
           WHERE id = ${z.personId} AND NOT COALESCE(is_blocked, FALSE) RETURNING id`) as any[];
        vertrieb = r.length > 0;
      }
    }
  }

  const [zeile] = (await lauf`
    INSERT INTO fiaon_kontakt_sperren (person_id, firma_id, angebot_id, email_norm, telefon_norm, name, grund_art, grund_text, quelle,
                                       gesetzt_von_id, gesetzt_von_name, werbesperre_gesetzt, vertriebssperre_gesetzt)
    VALUES (${z.personId}::int, ${z.firmaId}::int, ${z.angebotId}::int, ${emailNorm}::text, ${telefonNorm}::text, ${z.name}::text,
            ${e.grundArt}, ${e.grundText}, ${ein.quelle}, ${wer.id}::int, ${wer.name || "unbekannt"}, ${werbe}, ${vertrieb})
    RETURNING *`) as any[];
  const s = sperreAusZeile(zeile);
  await verlaufSchreiben(s, `${KONTAKT_SPERRE_WORTE.marke}: ${s.satz}.`, wer, lauf);
  console.log(`[KONTAKT-SPERRE] #${s.id} gesetzt (${ein.quelle}, ${e.grundArt}) von ${wer.name}${werbe ? " · Werbesperre" : ""}${vertrieb ? " · Vertriebssperre" : ""}`);
  return { ok: true, neu: true, sperre: s, meldung: `Gesperrt — ${s.satz}. Fällt aus Anruflisten, Lead-Takt, automatischen Mails und WhatsApp; kein neues Angebot über den Honorarrechner.` };
}

// ═══════════════════════════════════════════════════════════════════════════
// AUFHEBEN — nur die Leitung (prüft der Aufrufer), mit Grund; die Zeile bleibt als Protokoll
// ═══════════════════════════════════════════════════════════════════════════
export async function kontaktSperreAufheben(
  id: number, grundRoh: unknown, wer: Wer, lauf: Lauf = sqlPool,
): Promise<{ ok: true; meldung: string; sperre: KontaktSperre; schon?: true } | { ok: false; status: number; error: string }> {
  const g = aufhebenEingabePruefen(grundRoh);
  if (!g.ok) return { ok: false, status: 400, error: g.error };
  await kontaktSperreBereit(lauf);
  const [z] = (await lauf`
    UPDATE fiaon_kontakt_sperren SET aufgehoben_am = NOW(), aufgehoben_von_id = ${wer.id}::int, aufgehoben_von_name = ${wer.name || "unbekannt"},
           aufhebe_grund = ${g.grund}
     WHERE id = ${id} AND aufgehoben_am IS NULL RETURNING *`) as any[];
  if (!z) {
    const [da] = (await lauf`SELECT * FROM fiaon_kontakt_sperren WHERE id = ${id}`) as any[];
    if (!da) return { ok: false, status: 404, error: "Diese Sperre gibt es nicht." };
    const s0 = sperreAusZeile(da);
    return { ok: true, schon: true, sperre: s0, meldung: `Schon aufgehoben: ${s0.satz}` };
  }
  const s = sperreAusZeile(z);
  // Die Vertriebssperre, die DIESE Sperre gesetzt hat, kommt zurück — außer eine andere aktive Sperre hält die Person noch.
  let vertriebZurueck = false;
  if (s.vertriebssperreGesetzt && s.personId) {
    const noch = await kontaktSperreFinden({ personId: s.personId }, lauf).catch(() => null);
    if (!noch) {
      const r = (await lauf`UPDATE fiaon_persons SET is_blocked = FALSE, updated_at = NOW() WHERE id = ${s.personId} AND COALESCE(is_blocked, FALSE) RETURNING id`) as any[];
      vertriebZurueck = r.length > 0;
    }
  }
  await verlaufSchreiben(s, `${KONTAKT_SPERRE_WORTE.marke} aufgehoben: „${g.grund}“ (${wer.name}).${vertriebZurueck ? " Vertriebssperre zurückgenommen." : ""}`, wer, lauf);
  console.log(`[KONTAKT-SPERRE] #${s.id} aufgehoben von ${wer.name}${vertriebZurueck ? " · Vertriebssperre zurück" : ""}`);
  return {
    ok: true, sperre: s,
    meldung: `Sperre aufgehoben.${vertriebZurueck ? " Die Vertriebssperre ist zurückgenommen." : ""}${s.werbesperreGesetzt ? ` ${KONTAKT_SPERRE_WORTE.aufhebenHinweis}` : ""}`,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// LISTE (Chefbüro)
// ═══════════════════════════════════════════════════════════════════════════
export async function kontaktSperrenListe(opt: { mitAufgehobenen?: boolean; limit?: number } = {}, lauf: Lauf = sqlPool): Promise<{ aktiv: KontaktSperre[]; aufgehoben: KontaktSperre[] }> {
  await kontaktSperreBereit(lauf);
  const limit = Math.max(1, Math.min(500, Math.round(Number(opt.limit ?? 200))));
  const aktiv = ((await lauf`SELECT * FROM fiaon_kontakt_sperren WHERE aufgehoben_am IS NULL ORDER BY gesetzt_am DESC LIMIT ${limit}`) as any[]).map(sperreAusZeile);
  const aufgehoben = opt.mitAufgehobenen
    ? ((await lauf`SELECT * FROM fiaon_kontakt_sperren WHERE aufgehoben_am IS NOT NULL ORDER BY aufgehoben_am DESC LIMIT 50`) as any[]).map(sperreAusZeile)
    : [];
  return { aktiv, aufgehoben };
}

/**
 * E-580: Darf zu diesem Auftraggeber ein Angebot entstehen? null = ja; sonst der Satz für die Anlage (Chefbüro, Skript, Rechner).
 * Eine Störung lässt die Anlage zu (jedes Angebot geht ohnehin durch Justins Hand bzw. den Prüfvorbehalt) — und loggt.
 */
export async function angebotAnlageSperre(kunde: { email?: unknown; telefon?: unknown } | null | undefined, personId?: unknown): Promise<string | null> {
  try {
    const s = await kontaktSperreFinden({ personId: zahl(personId), email: kunde?.email, telefon: kunde?.telefon });
    if (!s) return null;
    const { angebotGesperrtSatz } = await import("@shared/fiaon-kontakt-sperre");
    return angebotGesperrtSatz(s.satz);
  } catch (e) {
    console.error("[KONTAKT-SPERRE] Prüfung vor der Angebots-Anlage nicht möglich, Anlage läuft:", String(e).slice(0, 160));
    return null;
  }
}
