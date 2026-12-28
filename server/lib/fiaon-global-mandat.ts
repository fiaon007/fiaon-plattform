// ═══════════════════════════════════════════════════════════════════════════
// DAS GLOBAL-MANDAT — Server (E-338, 12.10.2026)
//
// Justin: „Wir haben unser Dashboard gerade super vermischt mit Privatkunden …
//          Die Firmenkunden brauchen ein PERFEKTES Dashboard … UND unser Admin
//          Dashboard braucht eine Global Seite … 100 % synchron … und so, dass
//          sich das NICHT vermischt."
//
// Die Akte bleibt `fiaon_global_auftraege` (Schlüssel `ref`); Office, Chefbüro
// und Portal lesen dieselben Zeilen. Dieses Modul ergänzt, was dem Mandat
// fehlte — alles an derselben `ref`:
//
//   fiaon_global_schritte     der Fahrplan (Name → Gründung → EIN → Konto → Karten → Rahmen)
//   fiaon_global_kapital      Banken & Kapital: Konto, Karte, Kreditrahmen, Darlehen mit Status
//   fiaon_global_nachrichten  Anfragen und Antworten — ein Gesprächsfaden statt Einbahnstraße
//   fiaon_global_dokumente    + Titel, „vom Kunden gelesen", Post (Absender, Eingang), Unterschrift
//   fiaon_global_auftraege    + person_id, gesellschaft_plus (EIN, Registernummer, Agent, US-Adresse),
//                               ist_test_am, portal_neu_am (das neue Portal je Kunde freigeschaltet)
//
// FREIGABE: Das neue Portal sieht ein Kunde erst, wenn die Leitung es für
// IHN freischaltet (portal_neu_am). Bis dahin bleibt sein bisheriges „Mein
// Auftrag". Die Leitung sieht die Vorschau über das Chefbüro.
//
// VORSCHAU ZÄHLT NICHT: Öffnet die Leitung das Portal als Vorschau, wird
// nichts als „vom Kunden gelesen" vermerkt — keine Post, keine Antwort, kein
// Dokument (Justin, Regel „Kundenlinks nie selbst öffnen").
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { escapeHtml } from "./fiaon-html-pdf";
import {
  ensureGlobalBereich, lageLesen, verlaufSchreiben, dokumentSpeichern, nameAusMultipart, bereichMail, kundensatz,
  globalBereichOfficeSicht, globalGesellschaftSetzen,
  type BereichAgent, type DateiEin, type Erg, type Lage,
} from "./fiaon-global-bereich";
import {
  globalDokumentArt, globalDokumentArtText, globalKundeDarfArt, globalAblehnungOffen, istIsoTag, GLOBAL_VERLAUF_TEXT, GLOBAL_ABLEHNUNG_GRUND_MIN, GLOBAL_ABLEHNUNG_GRUND_MAX, type BereichSprache,
} from "@shared/fiaon-global-bereich";
import { unterschriftModus } from "@shared/fiaon-global-akte";
// E-455 (29.10.2026): die nächste Station je Akte für die Liste des Raums „Global-Kunden“ — dieselbe Rechnung wie die Karte „Als Nächstes“.
import { naechsteStation } from "@shared/fiaon-global-als-naechstes";
import { PORTAL_WACHE_ALT_HINWEIS } from "@shared/fiaon-global-portal-wache";
import { ablaufHakenErlaubt, ablaufTitel } from "@shared/fiaon-global-arbeitsablauf";
import {
  GLOBAL_FAHRPLAN, GLOBAL_FAHRPLAN_BEDARF, GLOBAL_GESELLSCHAFT_PLUS_FELDER, globalEinFormat, globalKapitalArt, globalKapitalArtTitel, globalKapitalStatus,
  globalKapitalStatusTitel, globalKapitalZaehlt, globalSchrittSatz, globalSchrittStatus, globalSchrittTitel, globalSchrittVorlage,
  globalTresorKategorie, globalAngebotKundeAnzeige, type GlobalGesellschaftPlus,
} from "@shared/fiaon-global-mandat";
import {
  GLOBAL_STATION_FELDER, globalPlusFuerKunde, globalPlusFuerTeam, stationKontaktWarnungen, stationKontoNummerEnde, stationStatusName, stationTelefonInt, stationVerlaufSaetze, stationWertePruefen,
} from "@shared/fiaon-global-stationen";
import { GLOBAL_DATEI_MAX_BYTES, GLOBAL_DOKUMENTE_MAX, globalDateiTyp, globalDateiname } from "./fiaon-global-bereich-regeln";
import { globalMeinAuftragUrl, globalTokenErzeugen, globalAufgabenZiel, globalMitarbeiter } from "./fiaon-global-auftrag";
// E-571 (14.12.2026): Mandat ohne Rechnung — Kennzeichen in Liste und Akte, Gesellschafter im Portal.
import { istPrivatmandat } from "@shared/fiaon-global-privatmandat";

const nein = (status: number, error: string) => ({ ok: false as const, status, error });
const iso = (v: unknown): string | null => (v ? new Date(v as any).toISOString() : null);
const tag = (v: unknown): string | null => {
  if (!v) return null;
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
  const d = new Date(v as any);
  return Number.isNaN(d.getTime()) ? null : new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};
const knapp = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const absatz = (v: unknown, max: number) => String(v ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
const t = (s: BereichSprache, de: string, en: string) => (s === "en" ? en : de);
function json<T>(v: unknown, leer: T): T {
  if (v && typeof v === "object") return v as T;
  try { return (JSON.parse(String(v ?? "")) as T) ?? leer; } catch { return leer; }
}

// ── SCHEMA ───────────────────────────────────────────────────────────────────
let bereit: Promise<void> | null = null;
export function ensureGlobalMandat(): Promise<void> {
  if (!bereit) {
    bereit = (async () => {
      await ensureGlobalBereich();
      await sqlPool.begin(async (tx: any) => {
        await tx`SET LOCAL lock_timeout = '3s'`;
        await tx`
          ALTER TABLE fiaon_global_auftraege
            ADD COLUMN IF NOT EXISTS person_id INTEGER,
            ADD COLUMN IF NOT EXISTS gesellschaft_plus JSONB,
            ADD COLUMN IF NOT EXISTS ist_test_am TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS portal_neu_am TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS portal_neu_von TEXT,
            ADD COLUMN IF NOT EXISTS arbeitsablauf_haken JSONB`;
        // E-462 (29.10.2026): Haken des Arbeitsablaufs je Auftrag — { schluessel: { am, von } } (shared/fiaon-global-arbeitsablauf.ts).
        await tx`
          ALTER TABLE fiaon_global_dokumente
            ADD COLUMN IF NOT EXISTS titel TEXT,
            ADD COLUMN IF NOT EXISTS kunde_gelesen_am TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS fiaon_gesehen_am TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS post_absender TEXT,
            ADD COLUMN IF NOT EXISTS post_eingang_am DATE,
            ADD COLUMN IF NOT EXISTS unterschrift_gefordert BOOLEAN NOT NULL DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS unterschrieben_am TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS unterschrift_name TEXT,
            ADD COLUMN IF NOT EXISTS unterschrift_ip TEXT,
            ADD COLUMN IF NOT EXISTS unterschrift_von_id BIGINT`;
      });
      await sqlPool`
        CREATE TABLE IF NOT EXISTS fiaon_global_schritte (
          id BIGSERIAL PRIMARY KEY,
          ref VARCHAR NOT NULL,
          schluessel TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'offen' CHECK (status IN ('offen', 'in_arbeit', 'beantragt', 'erledigt', 'entfaellt')),
          datum DATE,
          beantragt_am DATE,
          hinweis TEXT,
          intern TEXT,
          geaendert_von TEXT,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (ref, schluessel)
        )`;
      await sqlPool`
        CREATE TABLE IF NOT EXISTS fiaon_global_kapital (
          id BIGSERIAL PRIMARY KEY,
          ref VARCHAR NOT NULL,
          art TEXT NOT NULL,
          institut TEXT,
          produkt TEXT,
          status TEXT NOT NULL DEFAULT 'vorbereitung',
          betrag_cents BIGINT,
          beantragt_am DATE,
          entschieden_am DATE,
          hinweis TEXT,
          intern TEXT,
          sichtbar BOOLEAN NOT NULL DEFAULT TRUE,
          geaendert_von TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          geloescht_am TIMESTAMPTZ
        )`;
      await sqlPool`CREATE INDEX IF NOT EXISTS fiaon_global_kapital_ref_idx ON fiaon_global_kapital (ref) WHERE geloescht_am IS NULL`;
      // Stationen-Editor (22.10.2026, Migration 123): „beantragt“ als Status, Antragsdatum, Karte privat/Firma.
      await stationenSchemaSichern();
      await sqlPool`
        CREATE TABLE IF NOT EXISTS fiaon_global_nachrichten (
          id BIGSERIAL PRIMARY KEY,
          ref VARCHAR NOT NULL,
          von TEXT NOT NULL CHECK (von IN ('kunde', 'fiaon')),
          agent_id INTEGER,
          autor TEXT,
          text TEXT NOT NULL,
          dokument_id BIGINT,
          verlauf_id BIGINT UNIQUE,
          gelesen_kunde_am TIMESTAMPTZ,
          gelesen_fiaon_am TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sqlPool`CREATE INDEX IF NOT EXISTS fiaon_global_nachrichten_ref_idx ON fiaon_global_nachrichten (ref, created_at)`;
      // Die Person an der Akte: bisher nur über die Bestellzeile erreichbar — jetzt ein Feld.
      await sqlPool`
        UPDATE fiaon_global_auftraege g SET person_id = a.person_id
          FROM fiaon_applications a
         WHERE a.ref = g.ref AND g.person_id IS NULL AND a.person_id IS NOT NULL`.catch((e) => console.error("[GLOBAL-MANDAT] person_id nachtragen:", e));
      // Nachrichten, die Kunden vor E-338 aus „Mein Auftrag" schickten, stehen nur im Verlauf — sie kommen in den Faden.
      await sqlPool`
        INSERT INTO fiaon_global_nachrichten (ref, von, text, verlauf_id, gelesen_fiaon_am, created_at)
        SELECT v.ref, 'kunde', v.text, v.id, v.created_at, v.created_at
          FROM fiaon_global_verlauf v
         WHERE v.art = 'nachricht' AND v.von = 'kunde'
           AND NOT EXISTS (SELECT 1 FROM fiaon_global_nachrichten n WHERE n.verlauf_id = v.id)`.catch((e) => console.error("[GLOBAL-MANDAT] Nachrichten übernehmen:", e));
    })().catch((e) => { bereit = null; throw e; });
  }
  return bereit;
}

/**
 * Migration 123 zur Laufzeit: Spalten dazu (IF NOT EXISTS, keine Sperre auf Daten) und die Status-Wand WEITER machen —
 * nur, wenn sie „beantragt“ noch nicht kennt (pg_constraint lesen, dann EIN ALTER mit NOT VALID, ohne Tabellen-Scan).
 * Muster: firmaTeileCheckSichern (fiaon-global-angebot.ts).
 */
async function stationenSchemaSichern(): Promise<void> {
  await sqlPool.begin(async (tx: any) => {
    await tx`SET LOCAL lock_timeout = '3s'`;
    await tx`ALTER TABLE fiaon_global_schritte ADD COLUMN IF NOT EXISTS beantragt_am DATE`;
    await tx`ALTER TABLE fiaon_global_kapital ADD COLUMN IF NOT EXISTS inhaber TEXT`;
    // Migration 124 (die vollständige Akte): Pflichtunterlage je Dokument — hier mit, weil dokumentZusatzLesen sie liest.
    await tx`ALTER TABLE fiaon_global_dokumente ADD COLUMN IF NOT EXISTS pflicht_key TEXT, ADD COLUMN IF NOT EXISTS unterschrift_nachweis JSONB, ADD COLUMN IF NOT EXISTS unterschrift_art TEXT`;
    const [c] = (await tx`SELECT pg_get_constraintdef(oid) AS def FROM pg_constraint WHERE conname = 'fiaon_global_schritte_status_check' LIMIT 1`) as any[];
    if (!c || !/'beantragt'/.test(String(c.def))) {
      await tx`
        ALTER TABLE fiaon_global_schritte
          DROP CONSTRAINT IF EXISTS fiaon_global_schritte_status_check,
          ADD CONSTRAINT fiaon_global_schritte_status_check CHECK (status IN ('offen', 'in_arbeit', 'beantragt', 'erledigt', 'entfaellt')) NOT VALID`;
    }
  });
}

// ── LESEN ────────────────────────────────────────────────────────────────────
interface SchrittZeile { schluessel: string; etappe: number; titel: string; text: string; status: string; datum: string | null; beantragtAm: string | null; hinweis: string | null; intern?: string | null; geaendertVon?: string | null; geaendertAm?: string | null }

async function schritteLesen(ref: string, sprache: BereichSprache, fuer: "kunde" | "chef"): Promise<SchrittZeile[]> {
  const zeilen = (await sqlPool`
    SELECT schluessel, status, datum, beantragt_am, hinweis, intern, geaendert_von, updated_at FROM fiaon_global_schritte WHERE ref = ${ref}`) as any[];
  const nach = new Map(zeilen.map((z) => [String(z.schluessel), z]));
  return GLOBAL_FAHRPLAN.map((v) => {
    const z = nach.get(v.schluessel);
    return {
      schluessel: v.schluessel, etappe: v.etappe,
      titel: globalSchrittTitel(v.schluessel, sprache), text: globalSchrittSatz(v.schluessel, z?.status, sprache),
      status: z ? String(z.status) : "offen", datum: z ? tag(z.datum) : null, beantragtAm: z ? tag(z.beantragt_am) : null, hinweis: z?.hinweis ? String(z.hinweis) : null,
      ...(fuer === "chef" ? { intern: z?.intern ? String(z.intern) : null, geaendertVon: z?.geaendert_von ?? null, geaendertAm: iso(z?.updated_at) } : {}),
    };
    // 27.10.2026: Stationen „nur bei Bedarf“ sieht der Kunde erst, wenn sie im Mandat angelegt sind; das Team sieht sie immer (zum Anlegen).
  }).filter((s) => fuer === "chef" ? true : s.status !== "entfaellt" && (!GLOBAL_FAHRPLAN_BEDARF.includes(s.schluessel) || nach.has(s.schluessel)));
}

async function kapitalLesen(ref: string, sprache: BereichSprache, fuer: "kunde" | "chef"): Promise<Record<string, unknown>[]> {
  const zeilen = (await sqlPool`
    SELECT id, art, institut, produkt, inhaber, status, betrag_cents, beantragt_am, entschieden_am, hinweis, intern, sichtbar, geaendert_von, updated_at
      FROM fiaon_global_kapital WHERE ref = ${ref} AND geloescht_am IS NULL
     ORDER BY COALESCE(beantragt_am, created_at::date) ASC, id ASC`) as any[];
  // 22.10.2026 (Stationen-Editor): Der Kunde sieht nie Institut oder Produktnamen (keine Banknamen) und einen Betrag
  // erst, wenn er zugesagt bzw. aktiv ist — über Konto, Karte und Rahmen entscheidet das Institut.
  const kunde = fuer === "kunde";
  return zeilen.filter((z) => !kunde || z.sichtbar).map((z) => ({
    id: Number(z.id), art: String(z.art), artText: globalKapitalArtTitel(String(z.art), sprache),
    institut: !kunde && z.institut ? String(z.institut) : null, produkt: !kunde && z.produkt ? String(z.produkt) : null,
    inhaber: z.inhaber === "privat" || z.inhaber === "firma" ? String(z.inhaber) : null,
    status: String(z.status), statusText: globalKapitalStatusTitel(String(z.status), sprache),
    betragCents: z.betrag_cents != null && (!kunde || z.status === "zugesagt" || z.status === "aktiv") ? Number(z.betrag_cents) : null,
    beantragtAm: tag(z.beantragt_am), entschiedenAm: tag(z.entschieden_am), hinweis: z.hinweis ? String(z.hinweis) : null,
    ...(fuer === "chef" ? { intern: z.intern ? String(z.intern) : null, sichtbar: !!z.sichtbar, geaendertVon: z.geaendert_von ?? null, geaendertAm: iso(z.updated_at) } : {}),
  }));
}

async function nachrichtenLesen(ref: string, fuer: "kunde" | "chef"): Promise<Record<string, unknown>[]> {
  const zeilen = (await sqlPool`
    SELECT n.id, n.von, n.autor, n.text, n.dokument_id, n.gelesen_kunde_am, n.gelesen_fiaon_am, n.created_at, ag.name AS agent_name, ag.first_name
      FROM fiaon_global_nachrichten n LEFT JOIN fiaon_agents ag ON ag.id = n.agent_id
     WHERE n.ref = ${ref} ORDER BY n.created_at ASC, n.id ASC LIMIT 500`) as any[];
  return zeilen.map((n) => ({
    id: Number(n.id), von: String(n.von), text: String(n.text), am: iso(n.created_at),
    // E-571: Das Chefbüro sieht bei Kunden-Nachrichten, wer angemeldet war (Name des Zugangs) — der Kunde selbst sieht es wie bisher nicht.
    autor: n.von === "kunde" ? (fuer === "chef" && n.autor ? String(n.autor) : null) : (n.autor ? String(n.autor) : (n.agent_name ? String(n.agent_name) : "FIAON")),
    ...(n.dokument_id ? { dokumentId: Number(n.dokument_id) } : {}),
    gelesen: n.von === "kunde" ? !!n.gelesen_fiaon_am : !!n.gelesen_kunde_am,
    ...(fuer === "chef" ? { gelesenAm: iso(n.von === "kunde" ? n.gelesen_fiaon_am : n.gelesen_kunde_am) } : {}),
  }));
}

/** Die Zusatzfelder der Dokumente (Titel, Post, Unterschrift, gelesen) — nach id. */
async function dokumentZusatzLesen(ref: string): Promise<Map<number, any>> {
  const zeilen = (await sqlPool`
    SELECT id, von, art, titel, kunde_gelesen_am, fiaon_gesehen_am, post_absender, post_eingang_am, unterschrift_gefordert, unterschrieben_am,
           unterschrift_name, unterschrift_von_id, mime, pflicht_key, unterschrift_art
      FROM fiaon_global_dokumente WHERE ref = ${ref} AND geloescht_am IS NULL`) as any[];
  return new Map(zeilen.map((z) => [Number(z.id), z]));
}

function dokumentZusatz(z: any): Record<string, unknown> {
  if (!z) return {};
  return {
    kategorie: globalTresorKategorie(z.art),
    ...(z.titel ? { titel: String(z.titel) } : {}),
    gelesen: !!z.kunde_gelesen_am,
    ...(String(z.art) === "post" ? { post: { absender: z.post_absender ? String(z.post_absender) : null, eingangAm: tag(z.post_eingang_am) } } : {}),
    ...(z.unterschrift_gefordert ? { unterschrift: { gefordert: true, unterschrieben: !!z.unterschrieben_am, am: iso(z.unterschrieben_am), name: z.unterschrift_name ?? null, modus: unterschriftModus(z.pflicht_key, z.unterschrift_art) } } : {}),
    ...(z.unterschrift_von_id ? { unterschriebeneFassungVon: Number(z.unterschrift_von_id) } : {}),
    istPdf: String(z.mime) === "application/pdf",
    ...(z.pflicht_key ? { pflichtKey: String(z.pflicht_key) } : {}),
  };
}

function gesellschaftPlusLesen(akte: any): GlobalGesellschaftPlus {
  return json<GlobalGesellschaftPlus>(akte?.gesellschaft_plus, {});
}
async function plusRoh(ref: string): Promise<GlobalGesellschaftPlus> {
  const [z] = (await sqlPool`SELECT gesellschaft_plus FROM fiaon_global_auftraege WHERE ref = ${ref} LIMIT 1`) as any[];
  return gesellschaftPlusLesen(z);
}

async function mandatZeile(ref: string): Promise<any | null> {
  await ensureGlobalMandat();
  const [z] = (await sqlPool`
    SELECT ref, person_id, gesellschaft_plus, ist_test_am, portal_neu_am, portal_neu_von, angebot_id, email, arbeitsablauf_haken
      FROM fiaon_global_auftraege WHERE ref = ${ref} LIMIT 1`) as any[];
  return z ?? null;
}

/** Ist für diesen Auftrag das neue Portal freigeschaltet? Seit 30.10.2026 (Justin): JEDER Kunde sieht das neue Portal —
 *  das bisherige gibt es nicht mehr. Die Spalte portal_neu_am bleibt nur als Verlauf (wann von Hand freigeschaltet). */
export async function globalPortalNeuFrei(_ref: string): Promise<boolean> {
  return true;
}

/**
 * Der Zusatz für das NEUE Portal — nur, wenn es für den Kunden freigeschaltet ist
 * oder die Leitung die Vorschau öffnet. `token` ist der gültige Link-Schlüssel.
 */
export async function globalMandatKundenZusatz(ref: string, token: string, sprache: BereichSprache, vorschau: boolean, opts: { kontoId?: number | null } = {}): Promise<Record<string, unknown>> {
  // 22.10.2026: Kunden mit älterer Vertragsfassung bekommen die Ergänzung „Befugnisse von FIAON“ — sie legt sich hier selbst
  // an (einmal) und steht dann unter „Für Sie zu tun“. Ein Fehler hier hält das Portal nicht an.
  const U = await import("./fiaon-global-unterschrift");
  await U.ergaenzungSicherstellen(ref);
  const z = await mandatZeile(ref);
  const [schritte, kapital, nachrichten, zusatz, dienste] = await Promise.all([
    schritteLesen(ref, sprache, "kunde"), kapitalLesen(ref, sprache, "kunde"), nachrichtenLesen(ref, "kunde"), dokumentZusatzLesen(ref),
    // Scheibe 1 „Ihr US-Büro“: gebuchte Zusatzdienste und was der Auftrag schon enthält (Texte liest die Seite aus shared/).
    // Ein Fehler hier leert nur den Bereich „Ihr Büro erweitern“ — das Portal lädt trotzdem.
    // Freigabe je Dienst: Der Kunde bekommt nur die freigegebenen; die Vorschau der Leitung alle (die Seite markiert den Rest).
    import("./fiaon-global-zusatz").then(async (m) => ({ gebucht: await m.zusatzKundenSicht(ref, token, vorschau), enthalten: await m.zusatzEnthalten(ref), freigegeben: await m.zusatzFreigabeLesen() }))
      .catch((e) => { console.error(`[GLOBAL-MANDAT] ${ref}: Zusatzdienste nicht gelesen:`, e); return { gebucht: [], enthalten: [], freigegeben: [] as string[], fehler: true }; }),
  ]);
  // Die vollständige Akte (22.10.2026): alle Rechnungen der Person, alle Verträge, die Pflichtunterlagen, das ZIP.
  // Ein Fehler hier leert nur diesen Teil — das Portal lädt trotzdem.
  const r = encodeURIComponent(ref); const tk = `t=${encodeURIComponent(token)}${vorschau ? "&vorschau=1" : ""}`;
  const akteKomplett = await import("./fiaon-global-akte-komplett").then(async (m) => ({
    rechnungen: await m.globalAkteRechnungen(ref, (b) => `/api/fiaon/global/mein-auftrag/${r}/rechnung/${encodeURIComponent(b)}?${tk}`),
    vertraege: await m.globalAkteVertraege(ref, (a) => `/api/fiaon/global/mein-auftrag/${r}/vertrag/${a}?${tk}`),
    pflicht: await m.globalPflichtSicht(ref, "kunde"),
    zipUrl: `/api/fiaon/global/mein-auftrag/${r}/akte.zip?${tk}`,
  })).catch((e) => { console.error(`[GLOBAL-MANDAT] ${ref}: Akte nicht gelesen:`, e); return { rechnungen: [], vertraege: [], pflicht: null, zipUrl: null, fehler: true }; });
  // Die Anrede für den Gruß („Guten Abend, Herr Hildbrand“) — nur Anrede und Nachname, nichts sonst.
  const [akte] = (await sqlPool`SELECT ansprechpartner, bestaetigungen, formular_angaben FROM fiaon_global_auftraege WHERE ref = ${ref} LIMIT 1`) as any[];
  const ap = json<Record<string, any>>(akte?.ansprechpartner, {});
  const anrede = ["Herr", "Frau", "Mr", "Mrs", "Ms"].includes(String(ap.anrede || "").trim()) ? String(ap.anrede).trim() : null;
  let gruss: Record<string, string | null> = {
    anrede, nachname: ap.nachname ? String(ap.nachname).trim() : null, vorname: ap.vorname ? String(ap.vorname).trim() : null,
    name: [ap.vorname, ap.nachname].filter(Boolean).join(" ").trim() || (ap.name ? String(ap.name).trim() : null),
  };
  // E-571 (14.12.2026): Hat das Mandat MEHRERE Zugänge, grüßt das Portal die angemeldete Person (Anrede und Nachname aus ihrem
  // Zugang) — nicht immer den Ansprechpartner. Mit einem Zugang (alle bisherigen Mandate) und mit dem Link bleibt es, wie es war.
  if (opts.kontoId) {
    const konten = (await sqlPool`
      SELECT k.id, k.name, k.anrede, k.nachname FROM fiaon_global_konto_refs r JOIN fiaon_global_konten k ON k.id = r.konto_id
       WHERE r.art = 'auftrag' AND r.ref = ${ref} AND r.entfernt_am IS NULL`.catch(() => [])) as any[];
    const ich = konten.find((k) => Number(k.id) === Number(opts.kontoId));
    if (konten.length > 1 && ich) {
      const name = String(ich.name ?? "").trim(); const nach = String(ich.nachname ?? "").trim();
      const vor = nach && name.endsWith(nach) ? name.slice(0, name.length - nach.length).trim() : "";
      const a = String(ich.anrede ?? "").trim();
      gruss = { anrede: ["Herr", "Frau", "Mr", "Mrs", "Ms"].includes(a) ? a : null, nachname: nach || null, vorname: vor || null, name: name || null };
    }
  }
  // E-571: Beim Mandat ohne Rechnung stehen die Gesellschafter mit ihren Anteilen in den Firmendaten (nur Name und Anteil).
  const mitglieder = istPrivatmandat(akte?.bestaetigungen) ? (json<Record<string, any>>(akte?.formular_angaben, {}).mitglieder as any[] | undefined ?? []) : [];
  const gesellschafter = mitglieder.filter((m) => m && knapp(m.name, 160) && Number(m.anteil) > 0).map((m) => ({ name: knapp(m.name, 160), anteil: Number(m.anteil) }));
  return {
    portalNeu: true,
    gruss,
    ...(gesellschafter.length ? { gesellschafter } : {}),
    ...(vorschau ? { vorschau: true } : {}),
    schritte, kapital, nachrichten, dienste, akte: akteKomplett,
    // Nur freigegebene Felder; ITIN und Kontonummer als Maske (Klartext nur über „Anzeigen“ → /itin, /kontonummer).
    gesellschaftPlus: globalPlusFuerKunde(gesellschaftPlusLesen(z)),
    dokumentZusatz: Object.fromEntries(Array.from(zusatz.entries()).map(([id, d]) => [String(id), dokumentZusatz(d)])),
    // Digital unterschreiben: je wartendem Dokument die Fassung zum Ansehen und die Namen, die noch unterschreiben.
    unterschriften: await U.unterschriftKundenSicht(ref).catch((e) => { console.error(`[GLOBAL-MANDAT] ${ref}: Unterschriften nicht gelesen:`, e); return {}; }),
  };
}

// ── CHEFBÜRO: DIE LISTE ──────────────────────────────────────────────────────
export async function globalMandateListe(): Promise<Record<string, unknown>> {
  await ensureGlobalMandat();
  const akten = (await sqlPool`
    SELECT g.ref, g.paket_key, g.firma_name, g.firma, g.ansprechpartner, g.email, g.etappe, g.gesellschaft, g.gesellschaft_plus,
           g.stichtag, g.naechster_schritt, g.naechster_schritt_bis, g.created_at, g.ist_test_am, g.portal_neu_am, g.person_id,
           g.zustaendig_agent_id, ag.name AS zustaendig_name, g.bestaetigungen,
           (SELECT COUNT(*)::int FROM fiaon_global_nachrichten n WHERE n.ref = g.ref AND n.von = 'kunde' AND n.gelesen_fiaon_am IS NULL) AS anfragen_neu,
           (SELECT COUNT(*)::int FROM fiaon_global_dokumente d WHERE d.ref = g.ref AND d.von = 'kunde' AND d.fiaon_gesehen_am IS NULL AND d.geloescht_am IS NULL) AS uploads_neu,
           (SELECT COUNT(*)::int FROM fiaon_global_dokumente d WHERE d.ref = g.ref AND d.unterschrift_gefordert AND d.unterschrieben_am IS NULL AND d.geloescht_am IS NULL) AS unterschriften_offen,
           (SELECT COUNT(*)::int FROM fiaon_global_dokumente d WHERE d.ref = g.ref AND d.art = 'post' AND d.kunde_gelesen_am IS NULL AND d.geloescht_am IS NULL) AS post_ungelesen,
           (SELECT MIN(f.faellig_am) FROM fiaon_global_fristen f WHERE f.ref = g.ref AND f.erledigt_am IS NULL) AS naechste_frist,
           (SELECT COUNT(*)::int FROM fiaon_global_schritte s WHERE s.ref = g.ref AND s.status = 'erledigt') AS schritte_erledigt,
           (SELECT COUNT(*)::int FROM fiaon_global_schritte s WHERE s.ref = g.ref AND s.status = 'entfaellt' AND NOT (s.schluessel = ANY(${GLOBAL_FAHRPLAN_BEDARF}))) AS schritte_entfallen,
           (SELECT COUNT(*)::int FROM fiaon_global_schritte s WHERE s.ref = g.ref AND s.status <> 'entfaellt' AND s.schluessel = ANY(${GLOBAL_FAHRPLAN_BEDARF})) AS schritte_bedarf,
           -- E-455: Stand je Station (nur Schlüssel + Status) — die Liste nennt daraus die nächste Station.
           (SELECT COALESCE(json_agg(json_build_object('k', s.schluessel, 's', s.status)), '[]'::json) FROM fiaon_global_schritte s WHERE s.ref = g.ref) AS stationen_stand
      FROM fiaon_global_auftraege g
      LEFT JOIN fiaon_agents ag ON ag.id = g.zustaendig_agent_id
     ORDER BY g.created_at DESC`) as any[];
  const mandate: Record<string, unknown>[] = [];
  for (const a of akten) {
    const l = await lageLesen(String(a.ref)).catch(() => null);
    const firma = json<Record<string, any>>(a.firma, {});
    const ap = json<Record<string, any>>(a.ansprechpartner, {});
    const g = json<Record<string, any>>(a.gesellschaft, {});
    const kunde = [ap.vorname, ap.nachname].filter(Boolean).join(" ").trim() || String(firma.name || a.firma_name || "");
    const gesamt = GLOBAL_FAHRPLAN.length - GLOBAL_FAHRPLAN_BEDARF.length + Number(a.schritte_bedarf || 0) - Number(a.schritte_entfallen || 0);
    // E-455: angelegte Stationen tragen ein Änderungszeichen (wie in der Chef-Sicht), fehlende gelten als offen.
    const stand = new Map(json<{ k: string; s: string }[]>(a.stationen_stand, []).map((x) => [String(x.k), String(x.s)]));
    const naechste = naechsteStation(GLOBAL_FAHRPLAN.map((v) => ({ schluessel: v.schluessel, status: stand.get(v.schluessel) ?? "offen", geaendertAm: stand.has(v.schluessel) ? "ja" : null })));
    mandate.push({
      ref: String(a.ref), status: l?.status ?? "offen", paket: String(a.paket_key),
      kunde, firma: firma.art === "privat" ? null : String(firma.name || a.firma_name || "") || null,
      email: a.email ? String(a.email) : null, personId: a.person_id != null ? Number(a.person_id) : null,
      llc: g.name ? String(g.name) : null, bundesstaat: g.bundesstaat ? String(g.bundesstaat) : null,
      etappe: l?.etappe ?? Number(a.etappe || 0),
      fortschritt: { erledigt: Number(a.schritte_erledigt || 0), gesamt: Math.max(1, gesamt) },
      naechsteStation: naechste ? { schluessel: naechste.schluessel, titel: globalSchrittTitel(naechste.schluessel, "de"), status: naechste.status } : null,
      naechsterSchritt: a.naechster_schritt ? String(a.naechster_schritt) : null,
      stichtag: tag(a.stichtag), naechsteFrist: tag(a.naechste_frist),
      zustaendig: a.zustaendig_name ? String(a.zustaendig_name) : null,
      anfragenNeu: Number(a.anfragen_neu || 0), uploadsNeu: Number(a.uploads_neu || 0),
      unterschriftenOffen: Number(a.unterschriften_offen || 0), postUngelesen: Number(a.post_ungelesen || 0),
      test: !!a.ist_test_am, portalNeu: true, angelegtAm: iso(a.created_at),
      // E-571: Mandat ohne Rechnung — Kennzeichen in der Liste.
      ...(istPrivatmandat(a.bestaetigungen) ? { ohneRechnung: true } : {}),
    });
  }
  const angebote = (await sqlPool`
    SELECT a.id, a.angebot_ref, a.fassung, a.status, a.kunde, a.gueltig_bis, a.angenommen_am, a.person_id, a.created_at
      FROM fiaon_global_angebote a
     WHERE a.auftrag_ref IS NULL AND a.status IN ('offen', 'eingereicht', 'angenommen')
       -- E-540: „eingereicht“ = unterschrieben, wartet auf unsere Prüfung (Prüfvorbehalt) — gehört in die Arbeitsliste.
       -- 22.10.2026: ein Begleitvertrag mit Akte (per Knopf, verbunden über angebot_id) ist kein „Angebot in Arbeit“ mehr.
       AND NOT EXISTS (SELECT 1 FROM fiaon_global_auftraege g WHERE g.angebot_id = a.id)
     ORDER BY a.created_at DESC`) as any[];
  const echt = mandate.filter((m) => !m.test && m.status !== "storniert");
  const heute = berlinToday();
  const in30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  return {
    mandate,
    angebote: angebote.map((a) => {
      // „[object Object]“ in der Leiste (22.10.2026): Firmen-/Kapitalangebote tragen firma als Objekt — eine Auflösung in shared/.
      const k = globalAngebotKundeAnzeige(a.kunde);
      const fassung = String(a.fassung || "");
      return {
        id: Number(a.id), angebotRef: String(a.angebot_ref), status: String(a.status),
        art: fassung.startsWith("IA-FIRMA") ? "firma" : fassung.startsWith("IA-BEGLEIT") ? "begleit" : fassung.startsWith("IA-FOLGE") ? "folge" : fassung.startsWith("IA-KOOP") ? "koop" : fassung.startsWith("IA-KAPITAL") ? "kapital" : "individuell",
        kunde: k.name,
        firma: k.firma,
        gueltigBis: tag(a.gueltig_bis), angenommenAm: iso(a.angenommen_am), personId: a.person_id != null ? Number(a.person_id) : null,
      };
    }),
    kennzahlen: {
      aktiv: echt.filter((m) => m.status !== "abgeschlossen").length,
      zahlungOffen: echt.filter((m) => m.status === "offen").length,
      anfragenNeu: echt.reduce((s, m) => s + Number(m.anfragenNeu), 0),
      uploadsNeu: echt.reduce((s, m) => s + Number(m.uploadsNeu), 0),
      unterschriftenOffen: echt.reduce((s, m) => s + Number(m.unterschriftenOffen), 0),
      fristen30: echt.filter((m) => m.naechsteFrist && String(m.naechsteFrist) >= heute && String(m.naechsteFrist) <= in30).length,
      angeboteOffen: angebote.filter((a) => String(a.status) === "offen").length,
    },
  };
}

// ── CHEFBÜRO: EIN MANDAT ─────────────────────────────────────────────────────
export async function globalMandatChefSicht(ref: string): Promise<Record<string, unknown> | null> {
  await ensureGlobalMandat();
  const office = await globalBereichOfficeSicht(ref);
  if (!office) return null;
  const z = await mandatZeile(ref);
  const [schritte, kapital, nachrichten, zusatz] = await Promise.all([
    schritteLesen(ref, "de", "chef"), kapitalLesen(ref, "de", "chef"), nachrichtenLesen(ref, "chef"), dokumentZusatzLesen(ref),
  ]);
  // E-443 (28.10.2026): Das Lesen der Akte schreibt NICHTS mehr. Vorher setzte dieser GET alle Kunden-Uploads auf „gesehen“ —
  // schon das bloße Betreten des Raums (er öffnet von selbst das neueste Mandat) löschte die Marke „neu“, ohne dass jemand
  // hinsah. Gesehen wird jetzt beim Öffnen der Datei (Dokument-Route) oder mit „Alle als gesehen markieren“ (globalChefGesehen).
  let person: Record<string, unknown> | null = null;
  if (z?.person_id) {
    const [p] = (await sqlPool`
      SELECT id, first_name, last_name, primary_email, primary_phone, is_blocked FROM fiaon_persons WHERE id = ${Number(z.person_id)} LIMIT 1`.catch(() => [])) as any[];
    if (p) person = { id: Number(p.id), name: [p.first_name, p.last_name].filter(Boolean).join(" "), email: p.primary_email ?? null, telefon: p.primary_phone ?? null, gesperrt: !!p.is_blocked };
  }
  const zugesagtCents = (kapital as any[]).filter((k) => globalKapitalZaehlt(String(k.art), String(k.status))).reduce((s, k) => s + Number(k.betragCents || 0), 0);
  const r = encodeURIComponent(ref);
  return {
    ...office,
    // Im Chefbüro über die Chefbüro-Wege (requireChef) — nicht über die Office-Wege, die eine Office-Sitzung erwarten.
    // E-443: `neu` = Kunden-Dokument, das im Chefbüro noch niemand geöffnet hat (fiaon_gesehen_am leer) — nur in der Chef-Sicht.
    dokumente: (office.dokumente as any[]).map((d) => {
      const z = zusatz.get(Number(d.id));
      return { ...d, ...dokumentZusatz(z), neu: d.von === "kunde" && !!z && !z.fiaon_gesehen_am, url: `/api/fiaon/chef/global/mandate/${r}/dokument/${d.id}` };
    }),
    vertragUrl: office.vertragUrl ? `/api/fiaon/admin/global/auftraege/${r}/vertrag.pdf` : null,
    rechnungUrl: office.rechnungUrl ? `/api/fiaon/admin/global/auftraege/${r}/rechnung.pdf` : null,
    schritte, kapital, nachrichten, zugesagtCents,
    gesellschaftPlus: globalPlusFuerTeam(gesellschaftPlusLesen(z)),
    kontaktVorschlag: await globalKontaktVorschlag(ref),
    person,
    test: !!z?.ist_test_am,
    portal: { neu: true, seit: iso(z?.portal_neu_am), von: z?.portal_neu_von ?? null },
    // E-451 (28.10.2026): EINE Quelle für „wer führt diese Akte“ — gesetzt, wohin die Aufgaben gehen, wen das Portal nennt.
    zustaendigkeit: await zustaendigkeitSicht(office),
    // E-462 (29.10.2026): die Haken des Arbeitsablaufs (Reiter „Arbeitsablauf“) — nur Schlüssel aus der festen Liste.
    arbeitsablaufHaken: arbeitsablaufHakenLesen(z?.arbeitsablauf_haken),
    // E-571 (14.12.2026): die persönlichen Zugänge dieses Mandats (bei zwei Personen beide) — Stand, ohne Geheimnisse.
    zugaenge: await zugaengeZurRef(ref),
  };
}

/** E-571: alle Konten, die mit dieser Akte verknüpft sind (art „auftrag“) — für die Akte im Chefbüro. Darf nie die Akte aufhalten. */
async function zugaengeZurRef(ref: string): Promise<{ email: string; name: string | null; status: string; eingeladenAm: string | null; eingerichtetAm: string | null; letzteAnmeldungAm: string | null }[]> {
  const zeilen = (await sqlPool`
    SELECT k.email, k.name, k.status, k.eingeladen_am, k.eingerichtet_am, k.letzte_anmeldung_am
      FROM fiaon_global_konto_refs r JOIN fiaon_global_konten k ON k.id = r.konto_id
     WHERE r.art = 'auftrag' AND r.ref = ${ref} AND r.entfernt_am IS NULL
     ORDER BY r.created_at ASC, k.id ASC`.catch(() => [])) as any[];
  return zeilen.map((k) => ({
    email: String(k.email), name: k.name ? String(k.name) : null, status: String(k.status),
    eingeladenAm: iso(k.eingeladen_am), eingerichtetAm: iso(k.eingerichtet_am), letzteAnmeldungAm: iso(k.letzte_anmeldung_am),
  }));
}

// ── E-462 (29.10.2026): DER ARBEITSABLAUF — HAKEN VON HAND ──────────────────
// Die Schritte mit Fahrplan-Station zeigen ihren Stand von selbst; nur die übrigen (und die drei Vorab-Dinge vom Kunden)
// hakt das Team von Hand ab. Gespeichert je Auftrag in fiaon_global_auftraege.arbeitsablauf_haken als
// { schluessel: { am, von } }. Geschrieben wird mit jsonb_build_object in SQL — nie ein JSON-Text in jsonb (E-238).
function arbeitsablaufHakenLesen(roh: unknown): Record<string, { am: string; von: string }> {
  const o = json<Record<string, any>>(roh, {});
  const aus: Record<string, { am: string; von: string }> = {};
  for (const [k, v] of Object.entries(o ?? {})) {
    if (!ablaufHakenErlaubt(k) || !v || typeof v !== "object") continue;
    aus[k] = { am: String(v.am ?? ""), von: String(v.von ?? "") };
  }
  return aus;
}

export async function globalArbeitsablaufHaken(ref: string, ein: { schritt?: unknown; erledigt?: unknown }, agent: BereichAgent): Promise<Erg<{ meldung: string; haken: Record<string, { am: string; von: string }> }>> {
  const l = await lageOder404(ref);
  if ("fehler" in l) return l.fehler;
  const key = ein.schritt;
  if (!ablaufHakenErlaubt(key)) return nein(400, "Diesen Schritt hakt man nicht von Hand ab.");
  const an = ein.erledigt === true;
  const vorher = arbeitsablaufHakenLesen((await mandatZeile(ref))?.arbeitsablauf_haken);
  if (!!vorher[key] === an) return { ok: true, meldung: an ? "War schon abgehakt." : "War nicht abgehakt.", haken: vorher };
  const [z] = (an
    ? await sqlPool`
        UPDATE fiaon_global_auftraege
           SET arbeitsablauf_haken = COALESCE(arbeitsablauf_haken, '{}'::jsonb)
                 || jsonb_build_object(${key}::text, jsonb_build_object('am', NOW(), 'von', ${agent.name}::text)),
               updated_at = NOW()
         WHERE ref = ${ref} RETURNING arbeitsablauf_haken`
    : await sqlPool`
        UPDATE fiaon_global_auftraege
           SET arbeitsablauf_haken = COALESCE(arbeitsablauf_haken, '{}'::jsonb) - ${key}::text, updated_at = NOW()
         WHERE ref = ${ref} RETURNING arbeitsablauf_haken`) as any[];
  const titel = ablaufTitel(key);
  await verlaufSchreiben(ref, {
    art: "arbeitsablauf", sichtbar: false, agentId: agent.id || null,
    text: `Arbeitsablauf: ${titel} ${an ? "abgehakt" : "wieder geöffnet"} (${agent.name}).`,
  });
  return { ok: true, meldung: `${titel} ${an ? "abgehakt" : "wieder offen"}.`, haken: arbeitsablaufHakenLesen(z?.arbeitsablauf_haken) };
}

// ── E-451 (28.10.2026): ZUSTÄNDIGKEIT — EINE QUELLE ──────────────────────────
// Vorher widersprachen sich drei Stellen: Das Portal nannte beim Begleitvertrag ohne eingetragene Person den ersten
// Ansprechpartner des Angebots, die Aufgaben gingen an die Vorgabe „Neue Global-Aufträge an …“, und das Chefbüro zeigte
// niemanden. Die Quelle ist fiaon_global_auftraege.zustaendig_agent_id: Das Portal nennt diese Person (ansprechpartnerFuer),
// die Aufgaben folgen ihr (globalAufgabenZiel), und das Chefbüro zeigt sie und setzt sie (globalMandatZustaendigSetzen).
// Ist sie leer, gilt wie bisher der Ersatz — das Chefbüro sagt dann offen, wohin was geht.
async function zustaendigkeitSicht(office: Record<string, any>): Promise<Record<string, unknown>> {
  const gesetzt = office.zustaendig as { id: number; name: string } | null;
  const ziel = await globalAufgabenZiel(gesetzt?.id ?? null);
  let aufgabenAn: string;
  if (ziel.anBetreiber) aufgabenAn = "Board der Leitung (Justin)";
  else if (ziel.agentId) {
    const [a] = (await sqlPool`SELECT name FROM fiaon_agents WHERE id = ${ziel.agentId} LIMIT 1`.catch(() => [])) as any[];
    const name = a?.name ? String(a.name) : `Mitarbeiter ${ziel.agentId}`;
    aufgabenAn = gesetzt?.id === ziel.agentId ? name : `${name} (Vorgabe „Neue Global-Aufträge an …“)`;
  } else aufgabenAn = "niemand fest — Betreuer bzw. Vertriebsleitung";
  return {
    agentId: gesetzt?.id ?? null, name: gesetzt?.name ?? null, aufgabenAn,
    portalNennt: office.ansprechpartner?.name ? String(office.ansprechpartner.name) : null,
  };
}

/**
 * Wen das Chefbüro als zuständig eintragen darf: die aktiven Mitarbeiter von Vertrieb und Leitung (wie die Übergabe in
 * „Global-Aufträge“, globalMitarbeiter) — und die angemeldete Leitung selbst (ihr Konto ist ein Testkonto und fehlt dort;
 * ihre Aufgaben landen auf dem Board der Leitung, siehe globalAufgabenZiel).
 */
export async function globalZustaendigAuswahl(chefAgentId: number | null): Promise<{ id: number; name: string }[]> {
  const liste = (await globalMitarbeiter()).map((m) => ({ id: m.id, name: m.name }));
  if (chefAgentId && !liste.some((m) => m.id === chefAgentId)) {
    const [c] = (await sqlPool`
      SELECT id, name FROM fiaon_agents WHERE id = ${chefAgentId} AND COALESCE(active, TRUE) AND zugang_gesperrt_am IS NULL LIMIT 1`.catch(() => [])) as any[];
    if (c) liste.unshift({ id: Number(c.id), name: `${String(c.name)} (Leitung)` });
  }
  return liste;
}

/**
 * Die Zuständigkeit im Chefbüro setzen. Die offenen Aufgaben dieser Akte, die bei einem Mitarbeiter liegen, wandern mit
 * (delegieren — wie die Übergabe auf dem Board); was auf dem Board der Leitung liegt, bleibt dort. Keine Mail an den
 * Kunden; das Portal nennt ab dem nächsten Laden die neue Person. Interne Verlaufszeile.
 */
export async function globalMandatZustaendigSetzen(ref: string, agentIdRoh: unknown, agent: BereichAgent): Promise<Erg<{ meldung: string }>> {
  const l = await lageOder404(ref);
  if ("fehler" in l) return l.fehler;
  const id = Number(agentIdRoh);
  const ziel = (await globalZustaendigAuswahl(agent.id || null)).find((m) => m.id === id);
  if (!ziel) return nein(400, "Diese Person ist nicht aktiv oder darf keine Global-Akte führen.");
  const alt = l.akte.zustaendig_agent_id ? Number(l.akte.zustaendig_agent_id) : null;
  if (alt === id) return { ok: true, meldung: `${ziel.name} ist bereits zuständig.` };
  const [altName] = alt ? ((await sqlPool`SELECT name FROM fiaon_agents WHERE id = ${alt} LIMIT 1`.catch(() => [])) as any[]) : [];
  await sqlPool`UPDATE fiaon_global_auftraege SET zustaendig_agent_id = ${id}, updated_at = NOW() WHERE ref = ${ref}`;
  const aufgabenZiel = await globalAufgabenZiel(id);
  // E-451 Nachtrag (Gutachten): nur offene und laufende Aufgaben wandern — eine wartende (offene Rückfrage) bliebe sonst
  // durch delegieren() ohne ihre Frage als „offen“ beim Neuen liegen; sie bleibt, wo die Frage gestellt ist.
  const offen = (await sqlPool`
    SELECT id FROM fiaon_betreiber_todos
     WHERE schluessel LIKE ${`global:${ref}:%`} AND status IN ('offen', 'in_arbeit') AND zustaendig_art = 'agent'
       AND zustaendig_agent_id IS DISTINCT FROM ${aufgabenZiel.agentId}`.catch(() => [])) as any[];
  let gewandert = 0;
  if (offen.length) {
    const { delegieren } = await import("../routes/fiaon-betreiber-todo");
    for (const t of offen) {
      const f = await delegieren(Number(t.id), aufgabenZiel.anBetreiber ? null : aufgabenZiel.agentId, "").catch((e) => String(e?.message ?? e));
      if (f) console.error(`[GLOBAL-MANDAT] ${ref}: Aufgabe ${t.id} nicht übergeben — ${f}`); else gewandert++;
    }
  }
  const wohin = aufgabenZiel.anBetreiber ? "auf das Board der Leitung" : `an ${ziel.name}`;
  await verlaufSchreiben(ref, {
    art: "zustaendig", sichtbar: false, agentId: agent.id || null,
    text: `Zuständigkeit: ${ziel.name}${altName?.name ? ` (vorher ${String(altName.name)})` : ""} — gesetzt im Chefbüro (${agent.name}); ${gewandert} offene ${gewandert === 1 ? "Aufgabe" : "Aufgaben"} ${wohin} übergeben.`,
  });
  return { ok: true, meldung: `${ziel.name} ist jetzt zuständig. Das Portal nennt ${ziel.name.replace(/ \(Leitung\)$/, "")} als Ansprechpartner; ${gewandert} offene ${gewandert === 1 ? "Aufgabe ging" : "Aufgaben gingen"} ${wohin}. Eine Mail ging nicht raus.` };
}

// ── E-451 (28.10.2026): DIE ZAHL AM MENÜPUNKT „GLOBAL-MANDATE“ ──────────────
/**
 * Wie viele Akten haben Neues vom Kunden? Neu = ungesehene Kunden-Uploads (dazu zählen die frisch unterschriebenen
 * Fassungen: die digitale Unterschrift und der Scan des Kunden legen ein Dokument mit von = 'kunde' an, das bis zum
 * Öffnen fiaon_gesehen_am = NULL trägt) oder ungelesene Kundennachrichten — dieselben Bedingungen wie die Zahl am Mandat
 * in der Liste (globalMandateListe). Ohne Test-Akten und Stornos, wie die Kennzahlen. Nur lesen, leicht (zwei EXISTS je Akte).
 */
export async function globalChefNeuZahl(): Promise<{ akten: number }> {
  await ensureGlobalMandat();
  const [z] = (await sqlPool`
    SELECT COUNT(*)::int AS n FROM fiaon_global_auftraege g
     WHERE g.ist_test_am IS NULL AND COALESCE(g.status, '') <> 'storniert'
       -- E-451 Nachtrag (Gutachten): storniert wie in der Liste (statusAus) — auch über die Rechnung (cancelled_at, cancelled/superseded).
       AND NOT EXISTS (SELECT 1 FROM fiaon_applications b WHERE b.ref = g.ref
                        AND (b.archived_at IS NOT NULL OR b.cancelled_at IS NOT NULL OR COALESCE(b.payment_status, '') IN ('cancelled', 'superseded')))
       AND (EXISTS (SELECT 1 FROM fiaon_global_dokumente d
                     WHERE d.ref = g.ref AND d.von = 'kunde' AND d.fiaon_gesehen_am IS NULL AND d.geloescht_am IS NULL)
         OR EXISTS (SELECT 1 FROM fiaon_global_nachrichten n
                     WHERE n.ref = g.ref AND n.von = 'kunde' AND n.gelesen_fiaon_am IS NULL))`) as any[];
  return { akten: Number(z?.n ?? 0) };
}

/** Der Link, mit dem die Leitung das NEUE Portal so sieht wie der Kunde — ohne dass etwas als gelesen gilt. */
export function globalVorschauLink(ref: string): string {
  const token = globalTokenErzeugen(ref, 2 * 60 * 60 * 1000);
  return `/business/auftrag/${encodeURIComponent(ref)}?t=${encodeURIComponent(token)}&vorschau=neu`;
}
/** Der Link, den der Kunde bekommt (ein Jahr gültig, verlängert sich beim Besuch). */
export function globalKundenLink(ref: string): string {
  return globalMeinAuftragUrl(ref);
}

// ── CHEFBÜRO: SCHREIBEN ──────────────────────────────────────────────────────
async function lageOder404(ref: string): Promise<Lage | { fehler: ReturnType<typeof nein> }> {
  await ensureGlobalMandat();
  const l = await lageLesen(ref);
  return l ?? { fehler: nein(404, "Diesen Auftrag gibt es nicht.") };
}

export async function globalSchrittSetzen(ref: string, ein: Record<string, unknown>, agent: BereichAgent): Promise<Erg<{ meldung: string }>> {
  const l = await lageOder404(ref);
  if ("fehler" in l) return l.fehler;
  const v = globalSchrittVorlage(ein.schluessel);
  if (!v) return nein(400, "Diesen Schritt gibt es nicht.");
  const status = globalSchrittStatus(ein.status) ?? "offen";
  const datum = ein.datum ? String(ein.datum) : null;
  if (datum && !istIsoTag(datum)) return nein(400, "Das Datum ist ungültig.");
  const hinweis = absatz(ein.hinweis, 600) || null;
  if (hinweis) { const f = kundensatz(hinweis); if (f) return nein(400, f); }
  const intern = absatz(ein.intern, 1200) || null;
  const [vorher] = (await sqlPool`SELECT status, hinweis FROM fiaon_global_schritte WHERE ref = ${ref} AND schluessel = ${v.schluessel}`) as any[];
  const datumWert = datum ?? (status === "erledigt" && vorher?.status !== "erledigt" ? berlinToday() : null);
  // E-544: eine unverändert mitgeschickte Aufforderung endet mit „erledigt“ (wie in globalStationSpeichern).
  const hinweisWert = (status === "erledigt" || status === "beantragt") && vorher?.status !== status && hinweis && hinweis === (vorher?.hinweis ?? null) && PORTAL_WACHE_ALT_HINWEIS.test(hinweis) ? null : hinweis;
  await sqlPool`
    INSERT INTO fiaon_global_schritte (ref, schluessel, status, datum, hinweis, intern, geaendert_von, updated_at)
    VALUES (${ref}, ${v.schluessel}, ${status}, ${datumWert}, ${hinweisWert}, ${intern}, ${agent.name}, NOW())
    ON CONFLICT (ref, schluessel) DO UPDATE SET status = EXCLUDED.status,
      datum = COALESCE(EXCLUDED.datum, CASE WHEN EXCLUDED.status = fiaon_global_schritte.status THEN fiaon_global_schritte.datum END),
      hinweis = EXCLUDED.hinweis, intern = EXCLUDED.intern, geaendert_von = EXCLUDED.geaendert_von, updated_at = NOW()`;
  if (status === "erledigt" && vorher?.status !== "erledigt") {
    await verlaufSchreiben(ref, { art: "schritt", text: t(l.sprache, `Erledigt: ${globalSchrittTitel(v.schluessel, "de")}.`, `Done: ${globalSchrittTitel(v.schluessel, "en")}.`), sichtbar: true, agentId: agent.id });
  } else if (vorher?.status !== status) {
    await verlaufSchreiben(ref, { art: "schritt", text: `Schritt „${globalSchrittTitel(v.schluessel, "de")}“ → ${status}.`, sichtbar: false, agentId: agent.id });
  }
  return { ok: true, meldung: `„${globalSchrittTitel(v.schluessel, "de")}“ gespeichert.` };
}

export async function globalGesellschaftPlusSetzen(ref: string, ein: Record<string, unknown>, agent: BereichAgent): Promise<Erg<{ meldung: string }>> {
  const l = await lageOder404(ref);
  if ("fehler" in l) return l.fehler;
  // Die Grundangaben (Name, Form, Bundesstaat, gegründet, EIN ja/nein, ITIN) über den bestehenden Weg — der setzt auch die Pflichtfristen.
  const grund = ein.grund && typeof ein.grund === "object" ? (ein.grund as Record<string, unknown>) : null;
  let fristen = "";
  if (grund) {
    const g = await globalGesellschaftSetzen(ref, grund, agent, { vorZahlung: true });
    if (!g.ok) return g;
    const f = g.fristen;
    if (f.neu || f.geaendert || f.entfernt) fristen = ` Pflichtenkalender: ${f.neu} neu, ${f.geaendert} geändert, ${f.entfernt} entfernt.`;
  }
  // 22.10.2026: Die Felder des Stationen-Editors (ITIN, D-U-N-S, Konto, Adressen …) bleiben stehen, und von den sechs
  // Feldern dieses Formulars ändert sich nur, was MITGESCHICKT wird (leer = leeren). Vorher ersetzte es das ganze JSON
  // und hätte die ITIN gelöscht.
  const plus: GlobalGesellschaftPlus = { ...(await plusRoh(ref)) };
  const roh = ein.plus && typeof ein.plus === "object" ? (ein.plus as Record<string, unknown>) : {};
  for (const f of GLOBAL_GESELLSCHAFT_PLUS_FELDER) {
    if (!(f.feld in roh)) continue;
    // Adresse und Hinweis behalten ihre Zeilen (Straße / Ort), alles andere ist eine Zeile.
    const w = f.feld === "hinweis" || f.feld === "usAdresse" ? absatz(roh[f.feld], f.max) : knapp(roh[f.feld], f.max);
    delete (plus as any)[f.feld];
    if (!w) continue;
    if (f.feld === "ein") {
      const e = globalEinFormat(w);
      if (!e) return nein(400, "Die EIN hat neun Ziffern (Format 12-3456789).");
      plus.ein = e;
    } else (plus as any)[f.feld] = w;
  }
  if (plus.hinweis) { const f = kundensatz(plus.hinweis); if (f) return nein(400, f); }
  await sqlPool`UPDATE fiaon_global_auftraege SET gesellschaft_plus = ${sqlPool.json(plus as any)}, updated_at = NOW() WHERE ref = ${ref}`;
  await verlaufSchreiben(ref, { art: "gesellschaft", text: `Gesellschaftsdaten aktualisiert (${GLOBAL_GESELLSCHAFT_PLUS_FELDER.map((f) => f.feld).filter((k) => (plus as any)[k]).join(", ") || "leer"}).`, sichtbar: false, agentId: agent.id });
  return { ok: true, meldung: `Gesellschaftsdaten gespeichert.${fristen}` };
}

export async function globalKapitalSpeichern(ref: string, ein: Record<string, unknown>, agent: BereichAgent): Promise<Erg<{ meldung: string; id: number }>> {
  const l = await lageOder404(ref);
  if ("fehler" in l) return l.fehler;
  const art = globalKapitalArt(ein.art);
  if (!art) return nein(400, "Bitte die Art wählen (Konto, Karte, Kreditrahmen, Darlehen).");
  const status = globalKapitalStatus(ein.status) ?? "vorbereitung";
  const betragRoh = String(ein.betragUsd ?? "").replace(/[^\d]/g, "");
  const betragCents = betragRoh ? Math.min(Number(betragRoh), 100_000_000) * 100 : null;
  const beantragt = ein.beantragtAm ? String(ein.beantragtAm) : null;
  const entschieden = ein.entschiedenAm ? String(ein.entschiedenAm) : null;
  if ((beantragt && !istIsoTag(beantragt)) || (entschieden && !istIsoTag(entschieden))) return nein(400, "Ein Datum ist ungültig.");
  const hinweis = absatz(ein.hinweis, 600) || null;
  if (hinweis) { const f = kundensatz(hinweis); if (f) return nein(400, f); }
  const institut = knapp(ein.institut, 120) || null;
  const produkt = knapp(ein.produkt, 120) || null;
  // Je Karte: Firmenkarte oder private Karte (Score-Aufbau). Nur bei Karten.
  const inhaberRoh = String(ein.inhaber ?? "").trim();
  if (inhaberRoh && !["firma", "privat"].includes(inhaberRoh)) return nein(400, "Karte: bitte Firma oder privat wählen.");
  const inhaber = art === "karte" ? (inhaberRoh || "firma") : null;
  if (entschieden && entschieden > berlinToday()) return nein(400, "„Entschieden am“ liegt in der Zukunft.");
  if (beantragt && beantragt > berlinToday()) return nein(400, "„Beantragt am“ liegt in der Zukunft.");
  if (betragCents != null && (status === "abgelehnt")) return nein(400, "Ein abgelehnter Antrag hat keinen Betrag — bitte das Feld leeren.");
  const intern = absatz(ein.intern, 1200) || null;
  const sichtbar = ein.sichtbar !== false;
  const id = Number(ein.id);
  let neu: any;
  if (Number.isInteger(id) && id > 0) {
    [neu] = (await sqlPool`
      UPDATE fiaon_global_kapital SET art = ${art}, institut = ${institut}, produkt = ${produkt}, inhaber = ${inhaber}, status = ${status}, betrag_cents = ${betragCents},
             beantragt_am = ${beantragt}, entschieden_am = ${entschieden}, hinweis = ${hinweis}, intern = ${intern}, sichtbar = ${sichtbar},
             geaendert_von = ${agent.name}, updated_at = NOW()
       WHERE id = ${id} AND ref = ${ref} AND geloescht_am IS NULL RETURNING id`) as any[];
    if (!neu) return nein(404, "Diesen Eintrag gibt es nicht (mehr).");
  } else {
    [neu] = (await sqlPool`
      INSERT INTO fiaon_global_kapital (ref, art, institut, produkt, inhaber, status, betrag_cents, beantragt_am, entschieden_am, hinweis, intern, sichtbar, geaendert_von)
      VALUES (${ref}, ${art}, ${institut}, ${produkt}, ${inhaber}, ${status}, ${betragCents}, ${beantragt}, ${entschieden}, ${hinweis}, ${intern}, ${sichtbar}, ${agent.name})
      RETURNING id`) as any[];
  }
  const was = `${globalKapitalArtTitel(art, "de")}${institut ? ` (${institut})` : ""} — ${globalKapitalStatusTitel(status, "de")}`;
  await verlaufSchreiben(ref, {
    art: "kapital", agentId: agent.id, sichtbar: sichtbar && (status === "zugesagt" || status === "aktiv"),
    text: sichtbar && (status === "zugesagt" || status === "aktiv")
      ? t(l.sprache, `${globalKapitalArtTitel(art, "de")}: ${globalKapitalStatusTitel(status, "de")}.`, `${globalKapitalArtTitel(art, "en")}: ${globalKapitalStatusTitel(status, "en")}.`)
      : `Banken & Kapital: ${was}.`,
  });
  return { ok: true, id: Number(neu.id), meldung: `Gespeichert: ${was}.` };
}

export async function globalKapitalEntfernen(ref: string, idRoh: unknown, agent: BereichAgent): Promise<Erg<{ meldung: string }>> {
  await ensureGlobalMandat();
  const id = Number(idRoh);
  const [d] = Number.isInteger(id) && id > 0 ? ((await sqlPool`
    UPDATE fiaon_global_kapital SET geloescht_am = NOW(), geaendert_von = ${agent.name} WHERE id = ${id} AND ref = ${ref} AND geloescht_am IS NULL RETURNING art`) as any[]) : [];
  if (!d) return nein(404, "Diesen Eintrag gibt es nicht (mehr).");
  await verlaufSchreiben(ref, { art: "kapital", text: `Banken & Kapital: Eintrag (${globalKapitalArtTitel(String(d.art), "de")}) entfernt.`, sichtbar: false, agentId: agent.id });
  return { ok: true, meldung: "Eintrag entfernt." };
}

// ── STATIONEN-EDITOR (22.10.2026) ────────────────────────────────────────────
// Justin: „Die Schritte wie ITIN, D-U-N-S, EIN … wir müssen die echten Werte eintragen können — 100 % funktional.“
// EIN Weg für Chefbüro und Office: Status mit Datum UND die Werte der Station. Erst wird ALLES geprüft
// (stationWertePruefen, shared/fiaon-global-stationen.ts), dann geschrieben: Grunddaten über globalGesellschaftSetzen
// (setzt die Fristen), die übrigen Werte in gesellschaft_plus (die ITIN verschlüsselt), der Status in
// fiaon_global_schritte. Der Kunde liest beim ERSTEN Eintragen einen Satz im Verlauf („Ihre ITIN ist da.“), das Team
// eine interne Zeile mit Namen. Nie steht die ITIN im Verlauf, im Protokoll oder in einer Antwort.
const FELD_TITEL = new Map(Object.values(GLOBAL_STATION_FELDER).flat().map((f) => [f.feld, f.titel]));
/** gesellschaft als Objekt — auch wenn sie als JSON-Text (jsonb „string“, doppelt kodiert) in der Spalte steht (E-432). */
const GESELLSCHAFT_OBJEKT_SQL = `(CASE WHEN jsonb_typeof(gesellschaft) = 'string' AND (gesellschaft #>> '{}') LIKE '{%' THEN (gesellschaft #>> '{}')::jsonb ELSE gesellschaft END)`;
const leerWert = (v: unknown) => v == null || String(v).trim() === "";

export async function globalStationSpeichern(ref: string, ein: Record<string, unknown>, agent: BereichAgent, opts: {
  vorZahlung?: boolean;
  /** E-544: Berichtigung von etwas, das schon früher geschah (Übernahme, falsches Datum) — keine sichtbare Zeile „Erledigt: …“ mit dem heutigen Tag. */
  still?: boolean;
} = {}): Promise<Erg<{ meldung: string; gesellschaftPlus: Record<string, unknown>; hinweise: string[] }>> {
  const l = await lageOder404(ref);
  if ("fehler" in l) return l.fehler;
  if (l.status === "storniert") return nein(409, "Der Auftrag ist storniert.");
  const v = globalSchrittVorlage(ein.schluessel);
  if (!v) return nein(400, "Diese Station gibt es nicht.");
  const heute = berlinToday();
  // 1 · PRÜFEN — bevor irgendetwas geschrieben wird
  const statusNeu = ein.status === undefined ? undefined : globalSchrittStatus(ein.status);
  if (statusNeu === null) return nein(400, "Diesen Status gibt es nicht (offen, in Arbeit, beantragt, erledigt, entfällt).");
  const datumPruefen = (roh: unknown, was: string): string | null | { fehler: string } => {
    const d = String(roh ?? "").trim();
    if (!d) return null;
    if (!istIsoTag(d)) return { fehler: `${was}: bitte ein gültiges Datum wählen.` };
    if (d > heute) return { fehler: `${was}: Das Datum liegt in der Zukunft.` };
    return d;
  };
  const datumRoh = ein.datum === undefined ? undefined : datumPruefen(ein.datum, "Erledigt am");
  const beantragtRoh = ein.beantragtAm === undefined ? undefined : datumPruefen(ein.beantragtAm, "Beantragt am");
  for (const d of [datumRoh, beantragtRoh]) if (d && typeof d === "object") return nein(400, d.fehler);
  const datum = datumRoh as string | null | undefined;
  const beantragtAm = beantragtRoh as string | null | undefined;
  const hinweis = ein.hinweis === undefined ? undefined : (absatz(ein.hinweis, 600) || null);
  if (hinweis) { const f = kundensatz(hinweis); if (f) return nein(400, f); }
  const intern = ein.intern === undefined ? undefined : (absatz(ein.intern, 1200) || null);
  const werteRoh = ein.werte && typeof ein.werte === "object" ? (ein.werte as Record<string, unknown>) : {};
  const p = stationWertePruefen(v.schluessel, werteRoh, heute);
  // `feld` reist mit: Der Editor rahmt das Feld rot, an dem es hängt.
  if (!p.ok) return { ok: false as const, status: 400, error: p.error, feld: p.feld } as ReturnType<typeof nein>;

  // E-424: Die Kontaktperson ist nie jemand von FIAON — ein Name aus dem Team wird abgelehnt (Wyoming beanstandet Partner,
  // die dieselbe Person für viele Kunden eintragen). Abgleich mit den echten Mitarbeiterkonten (Vor- und Nachname).
  const kontaktNeu = p.werte.plus.kontaktperson;
  if (kontaktNeu) {
    const norm = (x: unknown) => String(x ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
    const team = (await sqlPool`SELECT name FROM fiaon_agents WHERE COALESCE(is_test_account, FALSE) = FALSE AND name IS NOT NULL`.catch(() => [])) as any[];
    if (team.some((a) => norm(a.name) && norm(a.name) === norm(kontaktNeu))) {
      return { ok: false as const, status: 400, error: "Kontaktperson: Das ist jemand aus dem FIAON-Team. Die Kontaktperson ist eine natürliche Person aus dem Kreis der Gesellschafter oder der Geschäftsführung des Kunden — in der Regel der Inhaber.", feld: "kontaktperson" } as ReturnType<typeof nein>;
    }
  }

  // 2 · GRUNDDATEN (Name, Form, Bundesstaat, Gründungstag) über den bestehenden Weg — er setzt die Pflichtfristen
  const g = l.gesellschaft ?? {};
  const grund: Record<string, unknown> = {};
  for (const [k, w] of Object.entries(p.werte.grund)) if ((w ?? null) !== ((g as any)[k] ?? null)) grund[k] = w ?? "";
  // Die alten Merker ziehen mit: EIN da → einVorhanden; ITIN da → itinStand „vorhanden“, beantragt → „beantragt“.
  if ("ein" in p.werte.plus && !!p.werte.plus.ein !== !!g.einVorhanden) grund.einVorhanden = !!p.werte.plus.ein;
  if (v.schluessel === "itin") {
    const itinDa = "itin" in p.werte.plus ? !!p.werte.plus.itin : !!(await plusRoh(ref)).itinEnc;
    let stand: string | null = g.itinStand ?? null;
    if (itinDa) stand = "vorhanden";
    else if (statusNeu === "beantragt") stand = "beantragt";
    else if (stand === "vorhanden") stand = "offen"; // die ITIN wurde geleert
    if (stand !== (g.itinStand ?? null)) grund.itinStand = stand ?? "";
  }
  let fristen = "";
  if (Object.keys(grund).length) {
    const r = await globalGesellschaftSetzen(ref, grund, agent, { vorZahlung: opts.vorZahlung === true });
    if (!r.ok) return r;
    const f = r.fristen;
    if (f.neu || f.geaendert || f.entfernt) fristen = ` Pflichtenkalender: ${f.neu} neu, ${f.geaendert} geändert, ${f.entfernt} entfernt.`;
  }

  // 3 · WERTE in gesellschaft_plus (ITIN und Kontonummer nur verschlüsselt)
  const vorher = await plusRoh(ref);
  const neu: Record<string, unknown> = { ...vorher };
  const gesetzt: string[] = []; const geaendert: string[] = []; const geleert: string[] = [];
  for (const [k, w] of Object.entries(p.werte.plus)) {
    if (k === "itin") {
      const { encryptSecret, decryptSecret } = await import("../routes/fiaon-agent");
      const alt = vorher.itinEnc ? decryptSecret(vorher.itinEnc) : null;
      if (!w) { if (vorher.itinEnc) { delete neu.itinEnc; delete neu.itinEnde; geleert.push(k); } continue; }
      if (alt === w) continue;
      neu.itinEnc = encryptSecret(w); neu.itinEnde = w.replace(/\D/g, "").slice(-4);
      (vorher.itinEnc ? geaendert : gesetzt).push(k);
      continue;
    }
    // E-553: die Kontonummer wie die ITIN — nur verschlüsselt, dazu das Ende für die Maske (bis vier Ziffern, nie mehr als
    // die Hälfte — sonst wäre die Maske einer kurzen Nummer der Klartext; stationKontoNummerEnde). Der Klartext
    // steht nie in gesellschaft_plus, nie im Verlauf, nie in einer Antwort (die Antwort ist globalPlusFuerTeam).
    if (k === "kontoNummer") {
      const { encryptSecret, decryptSecret } = await import("../routes/fiaon-agent");
      const alt = vorher.kontoNummerEnc ? decryptSecret(vorher.kontoNummerEnc) : null;
      if (!w) { if (vorher.kontoNummerEnc) { delete neu.kontoNummerEnc; delete neu.kontoNummerEnde; geleert.push(k); } continue; }
      if (alt === w) continue;
      neu.kontoNummerEnc = encryptSecret(w); neu.kontoNummerEnde = stationKontoNummerEnde(w);
      (vorher.kontoNummerEnc ? geaendert : gesetzt).push(k);
      continue;
    }
    const alt = (vorher as Record<string, unknown>)[k];
    if (!w) { if (!leerWert(alt)) { delete neu[k]; geleert.push(k); } continue; }
    if (alt === w) continue;
    neu[k] = w;
    (leerWert(alt) ? gesetzt : geaendert).push(k);
  }
  if (gesetzt.length || geaendert.length || geleert.length) {
    await sqlPool`UPDATE fiaon_global_auftraege SET gesellschaft_plus = ${sqlPool.json(neu as any)}, updated_at = NOW() WHERE ref = ${ref}`;
  }

  // 4 · STATUS der Station
  const [alt] = (await sqlPool`SELECT status, datum, beantragt_am, hinweis, intern FROM fiaon_global_schritte WHERE ref = ${ref} AND schluessel = ${v.schluessel}`) as any[];
  const altStatus = alt ? String(alt.status) : "offen";
  const status = statusNeu ?? altStatus;
  const wechsel = status !== altStatus;
  // „Erledigt am“: gesetzt oder — beim Wechsel auf erledigt ohne Datum — heute; bei einem anderen Wechsel leer.
  const datumWert = datum !== undefined ? datum : wechsel ? (status === "erledigt" ? heute : null) : tag(alt?.datum);
  const beantragtWert = beantragtAm !== undefined ? beantragtAm : (wechsel && status === "beantragt" && !alt?.beantragt_am ? heute : tag(alt?.beantragt_am));
  // E-544: Mit „erledigt“ endet der alte Hinweis („bitte unterschreiben“, „wir reichen ein“) — stehen bleibt nur ein neu eingetragener.
  // Der Editor im Chefbüro schickt den alten Hinweis mit: Ist es dieselbe Aufforderung wie vorher, endet auch sie mit „erledigt“.
  // Auch „beantragt“ räumt den Hinweis der Vorbereitung weg (dann steht der Satz „ist gestellt“ da).
  const weiter = wechsel && (status === "erledigt" || status === "beantragt");
  const altePflicht = weiter && !!hinweis && hinweis === (alt?.hinweis ?? null) && PORTAL_WACHE_ALT_HINWEIS.test(hinweis);
  const hinweisWert = altePflicht ? null : hinweis !== undefined ? hinweis : weiter ? null : (alt?.hinweis ?? null);
  const internWert = intern !== undefined ? intern : (alt?.intern ?? null);
  const schrittAnders = !alt || wechsel || datumWert !== tag(alt.datum) || beantragtWert !== tag(alt.beantragt_am) || hinweisWert !== (alt.hinweis ?? null) || internWert !== (alt.intern ?? null);
  if (schrittAnders) {
    await sqlPool`
      INSERT INTO fiaon_global_schritte (ref, schluessel, status, datum, beantragt_am, hinweis, intern, geaendert_von, updated_at)
      VALUES (${ref}, ${v.schluessel}, ${status}, ${datumWert}, ${beantragtWert}, ${hinweisWert}, ${internWert}, ${agent.name}, NOW())
      ON CONFLICT (ref, schluessel) DO UPDATE SET status = EXCLUDED.status, datum = EXCLUDED.datum, beantragt_am = EXCLUDED.beantragt_am,
        hinweis = EXCLUDED.hinweis, intern = EXCLUDED.intern, geaendert_von = EXCLUDED.geaendert_von, updated_at = NOW()`;
  }

  // 22.10.2026 (erster Begleitvertrag): „Name geprüft“ erledigt → der bei der Annahme nur vorgemerkte Name (geprueft: false, E-399)
  // gilt als geprüft. Sonst nannte die Zahlungsseite ihn weiter „vorgemerkt“, während Portal und Station „erledigt“ sagten.
  // E-432 (28.10.2026): Die Akten der Kapital-Angebote trugen gesellschaft bis heute als JSON-TEXT (doppelt kodiert, jsonb_typeof
  // „string“) — dort lieferte gesellschaft->>'geprueft' NULL, das UPDATE traf keine Zeile, und die Zahlungsseite blieb bei
  // „vorgemerkt“. Jetzt wird der Text erst ausgepackt (ein Objekt bleibt, wie es ist); dabei wird er zum Objekt.
  if (v.schluessel === "name" && status === "erledigt") {
    await sqlPool`UPDATE fiaon_global_auftraege
                     SET gesellschaft = jsonb_set(${sqlPool.unsafe(GESELLSCHAFT_OBJEKT_SQL)}, '{geprueft}', 'true'::jsonb), updated_at = NOW()
                   WHERE ref = ${ref} AND gesellschaft IS NOT NULL AND (${sqlPool.unsafe(GESELLSCHAFT_OBJEKT_SQL)})->>'geprueft' = 'false'`;
  }

  // 5 · VERLAUF — der Kunde liest das Neue, das Team alles
  const titelDe = globalSchrittTitel(v.schluessel, "de");
  if (!opts.still) for (const satz of stationVerlaufSaetze(gesetzt, l.sprache)) await verlaufSchreiben(ref, { art: "station", text: satz, sichtbar: true, agentId: agent.id });
  const eigenerName = stationStatusName(v.schluessel, status, l.sprache);
  if (!opts.still && wechsel && (status === "erledigt" || status === "beantragt" || eigenerName)) {
    const titel = globalSchrittTitel(v.schluessel, l.sprache);
    // Stationen mit eigenen Status-Namen (EIN per Fax: „SS-4 zur Unterschrift“ → „Eingereicht (Fax)“ → „EIN erteilt“).
    const satz = eigenerName ? (status === "erledigt" ? `${eigenerName}.` : `${titel}: ${eigenerName}.`)
      : status === "erledigt" ? t(l.sprache, `Erledigt: ${titel}.`, `Done: ${titel}.`) : t(l.sprache, `Beantragt: ${titel}.`, `Applied for: ${titel}.`);
    await verlaufSchreiben(ref, { art: "schritt", text: satz, sichtbar: true, agentId: agent.id });
  }
  const teile: string[] = [];
  if (wechsel) teile.push(`Status ${altStatus} → ${status}`);
  const benenne = (liste: string[], wie: string) => { if (liste.length) teile.push(`${liste.map((k) => FELD_TITEL.get(k) ?? k).join(", ")} ${wie}`); };
  benenne(gesetzt, "eingetragen"); benenne(geaendert, "geändert"); benenne(geleert, "geleert");
  if (!wechsel && schrittAnders && alt) teile.push("Datum/Hinweis angepasst");
  if (teile.length) await verlaufSchreiben(ref, { art: "station", text: `Station „${titelDe}“: ${teile.join("; ")} (${agent.name}${opts.still ? ", stille Berichtigung" : ""}).`, sichtbar: false, agentId: agent.id });
  const kundeSieht = !opts.still && (stationVerlaufSaetze(gesetzt, l.sprache).length > 0 || (wechsel && (status === "erledigt" || status === "beantragt" || !!eigenerName)));
  // E-424: Warnungen zur Wohnanschrift der Kontaktperson (Postfach, virtuelles Büro, Agent-Adresse) — gespeichert wird trotzdem.
  const hinweise = v.schluessel === "agent" ? stationKontaktWarnungen(neu.kontaktAdresse, neu.agentAdresse) : [];
  return {
    ok: true, hinweise,
    gesellschaftPlus: globalPlusFuerTeam(neu as GlobalGesellschaftPlus),
    meldung: teile.length
      ? `„${titelDe}“ gespeichert${kundeSieht ? " — der Kunde sieht es jetzt in seinem Portal" : ""}.${fristen}`
      : `„${titelDe}“: nichts geändert.`,
  };
}

/** Die ITIN im Klartext — nur für „Anzeigen“ (Kunde im eigenen Portal, Team im Editor). Das Team hinterlässt eine interne Zeile. */
export async function globalItinKlartext(ref: string, wer: { team: BereichAgent | null }): Promise<string | null> {
  await ensureGlobalMandat();
  const p = await plusRoh(ref);
  if (!p.itinEnc) return null;
  const { decryptSecret } = await import("../routes/fiaon-agent");
  const klar = decryptSecret(p.itinEnc);
  if (klar && wer.team) await verlaufSchreiben(ref, { art: "station", text: `ITIN im Klartext angezeigt (${wer.team.name}).`, sichtbar: false, agentId: wer.team.id || null });
  return klar;
}

/**
 * E-553: Die Kontonummer im Klartext — nur für „Anzeigen“ (Kunde im eigenen Portal, Team im Editor), wie die ITIN.
 * Der Zugriff des Teams hinterlässt eine interne Verlaufszeile (ohne die Nummer).
 */
export async function globalKontoNummerKlartext(ref: string, wer: { team: BereichAgent | null }): Promise<string | null> {
  await ensureGlobalMandat();
  const p = await plusRoh(ref);
  if (!p.kontoNummerEnc) return null;
  const { decryptSecret } = await import("../routes/fiaon-agent");
  const klar = decryptSecret(p.kontoNummerEnc);
  if (klar && wer.team) await verlaufSchreiben(ref, { art: "station", text: `Kontonummer im Klartext angezeigt (${wer.team.name}).`, sichtbar: false, agentId: wer.team.id || null });
  return klar;
}

/**
 * E-424: Der Vorschlag für die Kontaktperson — der Kunde selbst, aus den Angaben des Auftrags (Ansprechpartner, und als
 * Wohnanschrift die Anschrift aus dem Auftrag, wenn er privat beauftragt hat). Das Team prüft und speichert.
 */
export async function globalKontaktVorschlag(ref: string): Promise<{ name: string; email: string; telefon: string; adresse: string; rolle: string } | null> {
  const [z] = (await sqlPool`SELECT ansprechpartner, firma FROM fiaon_global_auftraege WHERE ref = ${ref} LIMIT 1`.catch(() => [])) as any[];
  if (!z) return null;
  const ap = json<Record<string, any>>(z.ansprechpartner, {});
  const f = json<Record<string, any>>(z.firma, {});
  const name = [ap.vorname, ap.nachname].filter(Boolean).join(" ").trim() || (f.art === "privat" ? String(f.name ?? "").trim() : "");
  if (!name) return null;
  const adresse = f.art === "privat" ? [f.strasse, [f.plz, f.ort].filter(Boolean).join(" "), f.land].map((x) => String(x ?? "").trim()).filter(Boolean).join("\n") : "";
  return { name, email: String(ap.email ?? "").trim().toLowerCase(), telefon: stationTelefonInt(ap.telefon) ?? "", adresse, rolle: "inhaber" };
}

/** Für das Office (/agent/global/:ref): Stationen, Grunddaten, Werte (ITIN maskiert) und Karten/Rahmen — wie im Chefbüro. */
export async function globalStationenSicht(ref: string): Promise<Record<string, unknown> | null> {
  await ensureGlobalMandat();
  const l = await lageLesen(ref);
  if (!l) return null;
  const [schritte, kapital, plus, zusatz] = await Promise.all([schritteLesen(ref, "de", "chef"), kapitalLesen(ref, "de", "chef"), plusRoh(ref), dokumentZusatzLesen(ref)]);
  const dokumente = Array.from(zusatz.values()).map((d) => ({ id: Number(d.id), art: String(d.art), titel: d.titel ? String(d.titel) : null, ...dokumentZusatz(d) }));
  return { status: l.status, gesellschaft: l.gesellschaft, gesellschaftPlus: globalPlusFuerTeam(plus), schritte, kapital, dokumente, kontaktVorschlag: await globalKontaktVorschlag(ref) };
}

/**
 * Ein Dokument aus dem Chefbüro — jederzeit (auch vor dem Zahlungseingang, nur nicht bei Storno).
 * Optional: Titel, Post (Absender, Eingang), „Unterschrift anfordern", Mail an den Kunden.
 */
export async function globalMandatDokument(ref: string, ein: {
  art: unknown; datei: DateiEin | null; titel?: unknown; sichtbar: boolean; mitteilen: boolean; unterschrift: boolean;
  postAbsender?: unknown; postEingang?: unknown;
}, agent: BereichAgent): Promise<Erg<{ meldung: string; id: number }>> {
  const l = await lageOder404(ref);
  if ("fehler" in l) return l.fehler;
  if (l.status === "storniert") return nein(409, "Der Auftrag ist storniert.");
  const art = globalDokumentArt(ein.art);
  if (!art) return nein(400, "Bitte die Art des Dokuments wählen.");
  const datei = ein.datei;
  if (!datei?.buffer?.length) return nein(400, "Es ist keine Datei angekommen.");
  if (datei.buffer.length > GLOBAL_DATEI_MAX_BYTES) return nein(400, "Die Datei ist größer als 15 MB.");
  const typ = globalDateiTyp(datei.buffer);
  if (!typ) return nein(400, "Diese Datei lässt sich nicht ablegen. Möglich sind PDF, JPG, PNG und HEIC — geprüft wird der Inhalt, nicht die Endung.");
  if (ein.unterschrift && typ.mime !== "application/pdf") return nein(400, "Eine Unterschrift lässt sich nur für ein PDF anfordern.");
  const [anz] = (await sqlPool`SELECT COUNT(*)::int AS n FROM fiaon_global_dokumente WHERE ref = ${ref} AND von = 'fiaon' AND geloescht_am IS NULL`) as any[];
  if (Number(anz?.n || 0) >= GLOBAL_DOKUMENTE_MAX * 3) return nein(409, "Für diesen Auftrag liegen schon sehr viele Dokumente von FIAON im Tresor. Bitte erst Überholtes entfernen.");
  const istPost = art.art === "post";
  const absender = istPost ? knapp(ein.postAbsender, 160) : "";
  const eingang = istPost ? String(ein.postEingang ?? "") : "";
  if (istPost && !absender) return nein(400, "Bitte den Absender des Briefs angeben.");
  if (istPost && eingang && !istIsoTag(eingang)) return nein(400, "Das Eingangsdatum ist ungültig.");
  const titel = knapp(ein.titel, 160) || null;
  const sichtbar = ein.sichtbar || ein.unterschrift || istPost;
  const name = globalDateiname(nameAusMultipart(datei.originalname), typ.endung);
  const d = await dokumentSpeichern({ ref, von: "fiaon", art: art.art, dateiname: name, mime: typ.mime, inhalt: datei.buffer, sichtbar, agentId: agent.id });
  await sqlPool`
    UPDATE fiaon_global_dokumente SET titel = COALESCE(${titel}, titel),
           post_absender = ${istPost ? absender : null}, post_eingang_am = ${istPost ? (eingang || berlinToday()) : null},
           unterschrift_gefordert = ${ein.unterschrift}
     WHERE id = ${d.id} AND ref = ${ref}`;
  if (d.doppelt) return { ok: true, id: d.id, meldung: "Genau diese Datei liegt schon im Tresor — die Angaben wurden aktualisiert." };
  const anzeige = titel || globalDokumentArtText(art.art, l.sprache);
  const kundenText = istPost
    ? t(l.sprache, `Post für Ihre Gesellschaft eingegangen: ${absender}.`, `Mail for your company received: ${absender}.`)
    : ein.unterschrift
      ? t(l.sprache, `Zur Unterschrift bereitgestellt: ${anzeige}.`, `Ready for your signature: ${anzeige}.`)
      : t(l.sprache, `Neues Dokument in Ihrem Tresor: ${anzeige}.`, `New document in your vault: ${anzeige}.`);
  await verlaufSchreiben(ref, { art: istPost ? "post" : ein.unterschrift ? "unterschrift_angefordert" : "dokument", text: sichtbar ? kundenText : `Internes Dokument abgelegt: ${art.de} („${name}“).`, sichtbar, agentId: agent.id });
  if (!sichtbar) return { ok: true, id: d.id, meldung: "Dokument intern abgelegt — der Kunde sieht es nicht." };
  if (!ein.mitteilen) return { ok: true, id: d.id, meldung: "Abgelegt. Der Kunde sieht es im Portal; eine Mail ging nicht raus." };
  const mail = await bereichMail("global_dokument", l, {
    dokument_art: escapeHtml(istPost ? t(l.sprache, `Eingegangene Post — ${absender}`, `Incoming mail — ${absender}`) : ein.unterschrift ? t(l.sprache, `${anzeige} (zur Unterschrift)`, `${anzeige} (for signature)`) : anzeige),
    dokument_name: escapeHtml(name),
  }, agent.name);
  if (mail.ok) await verlaufSchreiben(ref, { art: "mail_dokument", text: `Mail „neues Dokument“ an den Kunden (${name}).`, sichtbar: false, agentId: agent.id });
  return { ok: true, id: d.id, meldung: mail.ok ? "Abgelegt und dem Kunden per Mail mitgeteilt." : `Abgelegt — die Mail an den Kunden ging NICHT raus (${mail.grund}).` };
}

/** Titel, Sichtbarkeit oder „Unterschrift anfordern" eines bestehenden Dokuments ändern. */
export async function globalMandatDokumentAendern(ref: string, idRoh: unknown, ein: Record<string, unknown>, agent: BereichAgent): Promise<Erg<{ meldung: string }>> {
  await ensureGlobalMandat();
  const id = Number(idRoh);
  const [d] = Number.isInteger(id) && id > 0 ? ((await sqlPool`
    SELECT id, von, mime, art, dateiname, sichtbar_fuer_kunde, unterschrift_gefordert, unterschrieben_am, unterschrift_von_id, abgelehnt_am, abgelehnt_grund, created_at FROM fiaon_global_dokumente
     WHERE id = ${id} AND ref = ${ref} AND geloescht_am IS NULL`) as any[]) : [];
  if (!d) return nein(404, "Dieses Dokument gibt es nicht (mehr).");
  const titel = ein.titel !== undefined ? (knapp(ein.titel, 160) || null) : undefined;
  const sichtbar = ein.sichtbar !== undefined ? ein.sichtbar === true : undefined;
  const unterschrift = ein.unterschrift !== undefined ? ein.unterschrift === true : undefined;
  if (unterschrift && String(d.mime) !== "application/pdf") return nein(400, "Eine Unterschrift lässt sich nur für ein PDF anfordern.");
  if (unterschrift === false && d.unterschrieben_am) return nein(409, "Dieses Dokument ist schon unterschrieben.");
  if (sichtbar === false && d.von === "kunde") return nein(400, "Was der Kunde selbst hochgeladen hat, sieht er immer.");
  // E-443 (28.10.2026): Art eines Kunden-Uploads korrigieren und „bitte neu“ (ablehnen mit Grund für den Kunden) — nur bei
  // Kunden-Dokumenten, nie bei einer unterschriebenen Fassung (die gehört zum Unterschrifts-Nachweis).
  const nurKunde = (was: string) => d.von !== "kunde" ? nein(400, `${was} geht nur bei Dokumenten, die der Kunde hochgeladen hat.`)
    : d.unterschrift_von_id ? nein(409, "Eine unterschriebene Fassung lässt sich nicht ändern — sie gehört zum Nachweis der Unterschrift.") : null;
  const artNeu = ein.art !== undefined ? globalDokumentArt(ein.art) : undefined;
  if (ein.art !== undefined) {
    const f = nurKunde("Die Art ändern"); if (f) return f;
    if (!artNeu || artNeu.art === "post") return nein(400, "Diese Dokumentart gibt es nicht — bitte eine Art aus der Liste wählen.");
    // E-443 (28.10.2026, Gutachten): nur Arten, die der Kunde selbst hochladen darf — sonst stünde nach „bitte neu“
    // eine Unterlage unter „Für Sie zu tun“, die er im Upload gar nicht wählen kann.
    if (!globalKundeDarfArt(artNeu.art)) return nein(400, `„${artNeu.de}“ legt nur FIAON ab — bitte eine Art wählen, die der Kunde selbst einreicht.`);
  }
  const grund = ein.ablehnen !== undefined ? absatz(ein.ablehnen, GLOBAL_ABLEHNUNG_GRUND_MAX) : undefined;
  if (grund !== undefined) {
    const f = nurKunde("„Bitte neu“"); if (f) return f;
    if (!globalKundeDarfArt(artNeu?.art ?? d.art)) return nein(400, "Diese Art legt nur FIAON ab — bitte erst die richtige Art wählen, dann „bitte neu“.");
    if (grund.length < GLOBAL_ABLEHNUNG_GRUND_MIN) return nein(400, "Bitte einen kurzen Grund für den Kunden angeben, z. B. „Foto statt Scan — bitte als PDF-Scan“.");
    const w = kundensatz(grund); if (w) return nein(400, w);
  }
  const zurueck = ein.ablehnungZurueck === true && !!d.abgelehnt_am;
  // E-443 (28.10.2026, Praxistest): Ist das Dokument schon durch einen neueren Upload derselben Unterlage ersetzt, ist beim
  // Kunden nichts offen — „bitte neu“ oder die Rücknahme schriebe ihm eine Verlaufszeile, die nicht stimmt. Dieselbe
  // Rechnung wie das Portal (globalAblehnungOffen).
  if (grund !== undefined || zurueck) {
    const andere = (await sqlPool`SELECT id, art, created_at, abgelehnt_am FROM fiaon_global_dokumente WHERE ref = ${ref} AND geloescht_am IS NULL AND id <> ${id}`) as any[];
    const zeit = (x: unknown) => (x ? new Date(x as string).toISOString() : null);
    const ersetzt = !globalAblehnungOffen({ id, art: String(artNeu?.art ?? d.art), am: zeit(d.created_at), abgelehntAm: "ja" },
      andere.map((x) => ({ id: Number(x.id), art: String(x.art), am: zeit(x.created_at), abgelehntAm: zeit(x.abgelehnt_am) })));
    if (ersetzt) return nein(409, "Dieses Dokument ist schon durch einen neueren Upload ersetzt — beim Kunden ist dazu nichts offen. „Bitte neu“ bei Bedarf am neuen Dokument setzen.");
  }
  // E-443 (28.10.2026, Gutachten): Doppelklick — dieselbe Ablehnung mit demselben Grund schreibt keine zweite Kundenzeile.
  const schonSo = grund !== undefined && !!d.abgelehnt_am && String(d.abgelehnt_grund ?? "") === grund;
  if (schonSo && artNeu == null && titel === undefined && sichtbar === undefined && unterschrift === undefined) {
    return { ok: true, meldung: "Ist schon als „bitte neu“ markiert — mit diesem Grund." };
  }
  const sieht = grund !== undefined || artNeu != null;
  await sqlPool`
    UPDATE fiaon_global_dokumente SET
      titel = CASE WHEN ${titel !== undefined} THEN ${titel ?? null} ELSE titel END,
      sichtbar_fuer_kunde = CASE WHEN ${sichtbar !== undefined || unterschrift === true} THEN ${(sichtbar ?? true) || unterschrift === true} ELSE sichtbar_fuer_kunde END,
      unterschrift_gefordert = CASE WHEN ${unterschrift !== undefined} THEN ${unterschrift ?? false} ELSE unterschrift_gefordert END,
      art = CASE WHEN ${artNeu != null} THEN ${artNeu?.art ?? null} ELSE art END,
      abgelehnt_am = CASE WHEN ${grund !== undefined} THEN NOW() WHEN ${zurueck} THEN NULL ELSE abgelehnt_am END,
      abgelehnt_grund = CASE WHEN ${grund !== undefined} THEN ${grund ?? null} WHEN ${zurueck} THEN NULL ELSE abgelehnt_grund END,
      abgelehnt_von = CASE WHEN ${grund !== undefined} THEN ${agent.name} WHEN ${zurueck} THEN NULL ELSE abgelehnt_von END,
      fiaon_gesehen_am = CASE WHEN ${sieht} THEN COALESCE(fiaon_gesehen_am, NOW()) ELSE fiaon_gesehen_am END
     WHERE id = ${id} AND ref = ${ref}`;
  const teile: string[] = [];
  if (titel !== undefined) teile.push("Titel");
  if (sichtbar !== undefined) teile.push(sichtbar ? "für den Kunden sichtbar" : "nur intern");
  if (unterschrift !== undefined) teile.push(unterschrift ? "Unterschrift angefordert" : "Unterschrift nicht mehr angefordert");
  if (artNeu) teile.push(`Art: ${globalDokumentArtText(d.art, "de")} → ${artNeu.de}`);
  if (grund !== undefined) teile.push(`„bitte neu“ (${grund})`);
  if (zurueck) teile.push("„bitte neu“ zurückgenommen");
  if (!teile.length) return { ok: true, meldung: "Nichts geändert." };
  await verlaufSchreiben(ref, { art: "dokument", text: `Dokument „${String(d.dateiname)}“: ${teile.join(", ")}.`, sichtbar: false, agentId: agent.id });
  // „Bitte neu“: eine Zeile, die der Kunde im Verlauf liest — KEINE Mail (die schickt die Leitung selbst, wenn sie will).
  if (grund !== undefined) {
    const l = await lageLesen(ref);
    const sprache: BereichSprache = l?.sprache ?? "de";
    await verlaufSchreiben(ref, { art: "dokument_neu", text: GLOBAL_VERLAUF_TEXT[sprache].dokumentNeu(globalDokumentArtText(artNeu?.art ?? d.art, sprache), grund), sichtbar: true, agentId: agent.id });
  } else if (zurueck) {
    // E-443 (28.10.2026, Gutachten): Rücknahme — die sichtbare Gegenzeile, sonst liest der Kunde weiter „bitte neu einreichen“.
    const l = await lageLesen(ref);
    const sprache: BereichSprache = l?.sprache ?? "de";
    await verlaufSchreiben(ref, { art: "dokument_ok", text: GLOBAL_VERLAUF_TEXT[sprache].dokumentWiederOk(globalDokumentArtText(artNeu?.art ?? d.art, sprache)), sichtbar: true, agentId: agent.id });
  }
  if (sieht) await globalKundenAufgabenErledigen(ref, agent.name);
  return {
    ok: true,
    meldung: grund !== undefined ? "Als „bitte neu“ markiert. Der Kunde sieht die Unterlage wieder unter „Für Sie zu tun“ — mit deinem Grund. Eine Mail ging nicht raus."
      : `Gespeichert: ${teile.join(", ")}.`,
  };
}

// ── E-443 (28.10.2026): GESEHEN IM CHEFBÜRO — und die Aufgaben dazu erledigen sich ───────
/**
 * Ein Kunden-Dokument gilt als gesehen, wenn die Leitung es im Chefbüro öffnet (Dokument-Route) oder „Alle als gesehen
 * markieren“ drückt — nie mehr beim bloßen Laden der Akte. `ids` = die geöffneten Dokumente, "alle" = die ganze Akte.
 * Gibt zurück, wie viele Dokumente dadurch neu als gesehen gelten.
 */
export async function globalChefGesehen(ref: string, ids: number[] | "alle", wer: string): Promise<number> {
  await ensureGlobalMandat();
  let zahl = 0;
  if (ids === "alle") {
    zahl = ((await sqlPool`
      UPDATE fiaon_global_dokumente SET fiaon_gesehen_am = NOW()
       WHERE ref = ${ref} AND von = 'kunde' AND fiaon_gesehen_am IS NULL AND geloescht_am IS NULL RETURNING id`) as any[]).length;
  } else {
    const liste = ids.filter((i) => Number.isInteger(i) && i > 0);
    if (!liste.length) return 0;
    zahl = ((await sqlPool`
      UPDATE fiaon_global_dokumente SET fiaon_gesehen_am = NOW()
       WHERE ref = ${ref} AND von = 'kunde' AND fiaon_gesehen_am IS NULL AND geloescht_am IS NULL AND id = ANY(${liste}) RETURNING id`) as any[]).length;
  }
  await globalKundenAufgabenErledigen(ref, wer);
  return zahl;
}

/**
 * Die offenen Aufgaben, die der Kunde ausgelöst hat, erledigen — sobald im Chefbüro gesehen (Muster: Erledigung beim
 * Beantworten einer Anfrage in globalMandatAntwort). Die Schlüssel kommen aus den Stellen, die sie anlegen:
 *   global:<ref>:eingang:<Tag>          eingangMelden — erledigt, sobald von diesem Berliner Tag nichts Ungesehenes mehr liegt
 *   global:<ref>:signatur:<Original>:<Nr> digitale Unterschrift — erledigt, sobald die unterschriebene Fassung gesehen ist
 *   global:<ref>:scan:<Original>         unterschriebener Scan — ebenso; AUSNAHME SS-4: dort folgt ein echter Handgriff
 *                                        (zurück an den Registered Agent), diese Aufgabe schließt das Team selbst.
 * E-443 (28.10.2026, Gutachten): nur nicht gelöschte Fassungen zählen — eine gelöschte, gesehene Teil-Fassung darf die
 * Aufgabe zur Endfassung nicht schließen. Hat das Team den Scan selbst hochgeladen (von = 'fiaon'), gilt er als gesehen.
 * Darf nie einen Weg aufhalten: Fehler landen nur im Log.
 */
export async function globalKundenAufgabenErledigen(ref: string, wer: string): Promise<void> {
  const ergebnis = `Im Chefbüro gesehen (${wer}).`;
  await sqlPool`
    UPDATE fiaon_betreiber_todos t SET status = 'erledigt', erledigt_am = COALESCE(t.erledigt_am, NOW()), ergebnis = COALESCE(t.ergebnis, ${ergebnis}), updated_at = NOW()
     WHERE t.schluessel LIKE ${`global:${ref}:eingang:%`} AND t.status <> 'erledigt'
       AND NOT EXISTS (
         SELECT 1 FROM fiaon_global_dokumente d
          WHERE d.ref = ${ref} AND d.von = 'kunde' AND d.fiaon_gesehen_am IS NULL AND d.geloescht_am IS NULL
            AND to_char(d.created_at AT TIME ZONE 'Europe/Berlin', 'YYYY-MM-DD') = split_part(t.schluessel, ':', 4))`
    .catch((e) => console.error(`[GLOBAL-MANDAT] ${ref}: Eingangs-Aufgaben nicht erledigt:`, e));
  await sqlPool`
    UPDATE fiaon_betreiber_todos t SET status = 'erledigt', erledigt_am = COALESCE(t.erledigt_am, NOW()), ergebnis = COALESCE(t.ergebnis, ${ergebnis}), updated_at = NOW()
     WHERE (t.schluessel LIKE ${`global:${ref}:signatur:%`} OR t.schluessel LIKE ${`global:${ref}:scan:%`}) AND t.status <> 'erledigt'
       AND EXISTS (
         SELECT 1 FROM fiaon_global_dokumente d LEFT JOIN fiaon_global_dokumente o ON o.id = d.unterschrift_von_id
          WHERE d.ref = ${ref} AND d.unterschrift_von_id IS NOT NULL AND d.geloescht_am IS NULL
            AND ((d.von = 'kunde' AND d.fiaon_gesehen_am IS NOT NULL) OR d.von = 'fiaon')
            AND split_part(t.schluessel, ':', 4) = d.unterschrift_von_id::text
            AND NOT (split_part(t.schluessel, ':', 3) = 'scan' AND COALESCE(o.pflicht_key, '') = 'irs_ss4'))`
    .catch((e) => console.error(`[GLOBAL-MANDAT] ${ref}: Unterschrifts-Aufgaben nicht erledigt:`, e));
}

/** Antwort von FIAON auf eine Anfrage — im Faden, optional mit Mail. Offene Nachrichten-Aufgaben werden erledigt. */
export async function globalMandatAntwort(ref: string, ein: { text?: unknown; mitteilen?: unknown }, agent: BereichAgent): Promise<Erg<{ meldung: string }>> {
  const l = await lageOder404(ref);
  if ("fehler" in l) return l.fehler;
  const text = absatz(ein.text, 4000);
  if (text.length < 2) return nein(400, "Bitte eine Antwort schreiben.");
  const f = kundensatz(text);
  if (f) return nein(400, f);
  await sqlPool`INSERT INTO fiaon_global_nachrichten (ref, von, agent_id, autor, text) VALUES (${ref}, 'fiaon', ${agent.id || null}, ${agent.name}, ${text})`;
  await sqlPool`UPDATE fiaon_global_nachrichten SET gelesen_fiaon_am = COALESCE(gelesen_fiaon_am, NOW()) WHERE ref = ${ref} AND von = 'kunde'`;
  await sqlPool`
    UPDATE fiaon_betreiber_todos SET status = 'erledigt', erledigt_am = COALESCE(erledigt_am, NOW()), ergebnis = COALESCE(ergebnis, 'Im Global-Arbeitsraum beantwortet.'), updated_at = NOW()
     WHERE schluessel LIKE ${`global:${ref}:nachricht:%`} AND status <> 'erledigt'`.catch(() => {});
  await verlaufSchreiben(ref, { art: "antwort", text: `Antwort an den Kunden: „${text.slice(0, 300)}${text.length > 300 ? " …" : ""}“`, sichtbar: false, agentId: agent.id });
  if (ein.mitteilen !== true) return { ok: true, meldung: "Antwort gespeichert. Der Kunde sieht sie im Portal; eine Mail ging nicht raus." };
  const mail = await bereichMail("global_nachricht", l, {}, agent.name);
  return { ok: true, meldung: mail.ok ? "Antwort gespeichert und dem Kunden per Mail mitgeteilt." : `Antwort gespeichert — die Mail ging NICHT raus (${mail.grund}).` };
}

export async function globalMandatAnfragenGelesen(ref: string): Promise<void> {
  await ensureGlobalMandat();
  await sqlPool`UPDATE fiaon_global_nachrichten SET gelesen_fiaon_am = NOW() WHERE ref = ${ref} AND von = 'kunde' AND gelesen_fiaon_am IS NULL`;
  // E-487 (09.11.2026): GELESEN ist nicht BEANTWORTET. Vorher (E-443) schloss schon das Aufklappen der Nachrichten im
  // Chefbüro die Nachrichten-Aufgaben — eine Kundenfrage zur Überweisung blieb so drei Tage ohne Antwort, die Aufgabe
  // stand auf „erledigt“. Jetzt schließt sie nur die Antwort (globalMandatAntwort) oder die Person von Hand mit Notiz;
  // das Lesen vermerkt nur, dass jemand sie gesehen hat (einmal je Aufgabe).
  await sqlPool`
    INSERT INTO fiaon_betreiber_todo_beitraege (todo_id, autor_art, autor_name, art, text)
    SELECT t.id, 'system', 'System', 'kommentar', 'Im Chefbüro gelesen — noch NICHT beantwortet. Die Aufgabe schließt sich mit der Antwort unter „Anfragen“ (oder von Hand mit Notiz, wenn per Telefon/Mail geantwortet wurde).'
      FROM fiaon_betreiber_todos t
     WHERE t.schluessel LIKE ${`global:${ref}:nachricht:%`} AND t.status <> 'erledigt'
       AND NOT EXISTS (SELECT 1 FROM fiaon_betreiber_todo_beitraege b WHERE b.todo_id = t.id AND b.text LIKE 'Im Chefbüro gelesen — noch NICHT beantwortet%')`.catch(() => {});
}

export async function globalMandatTest(ref: string, an: boolean, agent: BereichAgent): Promise<Erg<{ meldung: string }>> {
  await ensureGlobalMandat();
  const [z] = (await sqlPool`UPDATE fiaon_global_auftraege SET ist_test_am = CASE WHEN ${an} THEN COALESCE(ist_test_am, NOW()) END WHERE ref = ${ref} RETURNING ref`) as any[];
  if (!z) return nein(404, "Diesen Auftrag gibt es nicht.");
  await verlaufSchreiben(ref, { art: "test", text: an ? "Als Test / intern markiert." : "Test-Markierung entfernt.", sichtbar: false, agentId: agent.id });
  return { ok: true, meldung: an ? "Als Test markiert — zählt in keiner Kennzahl mehr." : "Test-Markierung entfernt." };
}

export async function globalMandatPortal(ref: string, an: boolean, agent: BereichAgent): Promise<Erg<{ meldung: string }>> {
  await ensureGlobalMandat();
  // 30.10.2026: Das bisherige Portal gibt es nicht mehr — Ausschalten ist nicht mehr möglich.
  if (!an) return nein(400, "Das bisherige Portal gibt es nicht mehr — jeder Kunde sieht das neue Portal.");
  const [z] = (await sqlPool`
    UPDATE fiaon_global_auftraege SET portal_neu_am = CASE WHEN ${an} THEN COALESCE(portal_neu_am, NOW()) END, portal_neu_von = ${an ? agent.name : null}
     WHERE ref = ${ref} RETURNING ref`) as any[];
  if (!z) return nein(404, "Diesen Auftrag gibt es nicht.");
  await verlaufSchreiben(ref, { art: "portal", text: an ? `Neues Kundenportal für diesen Kunden freigeschaltet (${agent.name}).` : `Neues Kundenportal wieder ausgeschaltet (${agent.name}).`, sichtbar: false, agentId: agent.id });
  return { ok: true, meldung: an ? "Freigeschaltet — der Kunde sieht ab seinem nächsten Besuch das neue Portal." : "Ausgeschaltet — der Kunde sieht wieder das bisherige Portal." };
}

// ── KUNDE: NACHRICHT IN DEN FADEN, GELESEN, UNTERSCHRIFT ─────────────────────
/** Aus globalKundenNachricht: die Verlaufszeile der Kundennachricht wird zur Zeile im Faden. */
export async function globalNachrichtAusVerlauf(ref: string, verlaufId: number | null, text: string, autor: string | null = null): Promise<void> {
  await ensureGlobalMandat();
  // E-571: `autor` = Name des angemeldeten Zugangs (bei zwei Personen am Mandat weiß das Chefbüro so, wer schrieb); sonst leer wie bisher.
  await sqlPool`
    INSERT INTO fiaon_global_nachrichten (ref, von, text, verlauf_id, autor) VALUES (${ref}, 'kunde', ${text}, ${verlaufId}, ${autor})
    ON CONFLICT (verlauf_id) DO NOTHING`;
}

export async function globalKundeHatGelesen(ref: string, was: "nachrichten" | { dokument: number }): Promise<void> {
  await ensureGlobalMandat();
  if (was === "nachrichten") {
    await sqlPool`UPDATE fiaon_global_nachrichten SET gelesen_kunde_am = NOW() WHERE ref = ${ref} AND von = 'fiaon' AND gelesen_kunde_am IS NULL`;
  } else {
    await sqlPool`UPDATE fiaon_global_dokumente SET kunde_gelesen_am = COALESCE(kunde_gelesen_am, NOW()) WHERE ref = ${ref} AND id = ${was.dokument}`;
  }
}

// 22.10.2026: Das Zeichenfeld („mit dem Finger unterschreiben“) ist abgelöst durch das eigene, E-SIGN-konforme
// Unterschreiben mit Zustimmung, getipptem Namen und Code per E-Mail — server/lib/fiaon-global-unterschrift.ts.

