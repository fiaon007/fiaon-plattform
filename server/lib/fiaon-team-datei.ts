// ═══════════════════════════════════════════════════════════════════════════
// TEAM-DATEIEN — ein PDF für bestimmte Mitarbeiter, geöffnet aus ihrer Aufgabe
// (Register E-553, 08.12.2026)
//
// VORHER: Eine Aufgabe (fiaon_betreiber_todos) kann nur einen Link tragen. Ein
// Tagesplan als PDF hatte keinen Ort in der Plattform — er ging per Mail oder Chat
// und war beim Durcharbeiten nicht dort, wo die Aufgabe steht.
// NACHHER: Das PDF liegt in fiaon_team_dateien, nur für die genannten Mitarbeiter
// (fuer_agent_ids). Die Aufgabe verlinkt auf GET /api/fiaon/agent/team-datei/:id;
// das Office zeigt den Link als „Öffnen"-Knopf. Wer die Datei nicht sehen darf,
// bekommt 404 — so erfährt niemand, dass es sie gibt.
//
// Absichtlich klein: kein Hochladen über die Oberfläche (die Ablage ruft
// Plattform-Code), keine Liste, kein Löschen außer über geloescht_am.
// ═══════════════════════════════════════════════════════════════════════════
import { createHash } from "node:crypto";
import { sqlPool } from "./db-pool";
import { istLeitungsRolle } from "./fiaon-geburtsdatum-akte";

export const TEAM_DATEI_MAX_BYTES = 15 * 1024 * 1024;
export const TEAM_DATEI_TITEL_MIN = 3;
export const TEAM_DATEI_TITEL_MAX = 160;
const DATEINAME_MUSTER = /^[A-Za-z0-9._-]{1,120}\.pdf$/;

let tabelleDa = false;
export async function ensureTeamDateiTabelle(): Promise<void> {
  if (tabelleDa) return;
  await sqlPool`
    CREATE TABLE IF NOT EXISTS fiaon_team_dateien (
      id SERIAL PRIMARY KEY,
      titel TEXT NOT NULL,
      dateiname TEXT NOT NULL,
      mime TEXT NOT NULL DEFAULT 'application/pdf',
      inhalt BYTEA NOT NULL,
      groesse INTEGER NOT NULL,
      sha256 TEXT NOT NULL,
      fuer_agent_ids INTEGER[] NOT NULL,
      erstellt_von TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      geloescht_am TIMESTAMPTZ
    )
  `;
  tabelleDa = true;
}

export type TeamDateiEingabe = {
  titel: string;
  dateiname: string;
  buffer: Buffer;
  fuerAgentIds: number[];
  von?: string | null;
};

/** REIN: prüft eine Ablage, ohne Datenbank. null = in Ordnung, sonst ein kurzer Satz. */
export function teamDateiFehler(e: Partial<TeamDateiEingabe> | null | undefined): string | null {
  if (!e) return "Keine Angaben.";
  const titel = typeof e.titel === "string" ? e.titel.trim() : "";
  if (titel.length < TEAM_DATEI_TITEL_MIN || titel.length > TEAM_DATEI_TITEL_MAX) return `Titel braucht ${TEAM_DATEI_TITEL_MIN} bis ${TEAM_DATEI_TITEL_MAX} Zeichen.`;
  const name = typeof e.dateiname === "string" ? e.dateiname : "";
  if (!DATEINAME_MUSTER.test(name) || name.startsWith(".") || name.includes("..")) return "Dateiname nur aus Buchstaben, Ziffern, Punkt, Strich und Unterstrich, mit .pdf am Ende.";
  const b = e.buffer;
  if (!Buffer.isBuffer(b) || b.length === 0) return "Die Datei ist leer.";
  if (b.length > TEAM_DATEI_MAX_BYTES) return "Die Datei ist größer als 15 MB.";
  if (b.subarray(0, 5).toString("latin1") !== "%PDF-") return "Nur PDF-Dateien sind erlaubt.";
  const ids = e.fuerAgentIds;
  if (!Array.isArray(ids) || ids.length === 0) return "Mindestens ein Mitarbeiter muss die Datei bekommen.";
  if (!ids.every((x) => typeof x === "number" && Number.isSafeInteger(x) && x > 0)) return "Mitarbeiter-Kennungen müssen positive ganze Zahlen sein.";
  return null;
}

/** Legt ein PDF für bestimmte Mitarbeiter ab. Schreibt nie den Inhalt ins Protokoll. */
export async function teamDateiAblegen(e: TeamDateiEingabe): Promise<{ ok: true; id: number } | { ok: false; error: string }> {
  const fehler = teamDateiFehler(e);
  if (fehler) return { ok: false, error: fehler };
  try {
    await ensureTeamDateiTabelle();
    const ids = Array.from(new Set(e.fuerAgentIds));
    const sha = createHash("sha256").update(e.buffer).digest("hex");
    const [z] = (await sqlPool`
      INSERT INTO fiaon_team_dateien (titel, dateiname, mime, inhalt, groesse, sha256, fuer_agent_ids, erstellt_von)
      VALUES (${e.titel.trim()}, ${e.dateiname}, 'application/pdf', ${e.buffer}, ${e.buffer.length}, ${sha},
              ${ids}::int[], ${e.von ? String(e.von).slice(0, 120) : null})
      RETURNING id
    `) as any[];
    return { ok: true, id: Number(z.id) };
  } catch (err) {
    console.error("[TEAM-DATEI] Ablage fehlgeschlagen:", (err as Error)?.message || "unbekannt");
    return { ok: false, error: "Die Datei konnte nicht gespeichert werden." };
  }
}

/** REIN: darf dieser Mitarbeiter die Datei öffnen? Nur Empfänger oder Leitung, nie gelöschte Dateien. */
export function teamDateiDarf(
  agent: { id: number; rolle?: string | null },
  datei: { fuer_agent_ids: number[]; geloescht_am: unknown },
): boolean {
  if (!agent || !datei) return false;
  if (datei.geloescht_am !== null && datei.geloescht_am !== undefined) return false;
  if (istLeitungsRolle(agent.rolle)) return true;
  const id = Number(agent.id);
  if (!Number.isSafeInteger(id) || id <= 0) return false;
  const ids = Array.isArray(datei.fuer_agent_ids) ? datei.fuer_agent_ids.map(Number) : [];
  return ids.includes(id);
}

/** REIN: sicherer Dateiname für Content-Disposition (nur ASCII, keine Anführungszeichen). */
export function teamDateiKopfName(dateiname: unknown): string {
  const n = String(dateiname ?? "").replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 120);
  return /\.pdf$/i.test(n) ? n : `${n || "datei"}.pdf`;
}

export type TeamDateiZeile = {
  id: number; titel: string; dateiname: string; mime: string; inhalt: Buffer;
  groesse: number; fuer_agent_ids: number[]; geloescht_am: unknown;
};

/** Liest eine Datei mit Inhalt. null = gibt es nicht. */
export async function teamDateiLesen(id: number): Promise<TeamDateiZeile | null> {
  await ensureTeamDateiTabelle();
  const [z] = (await sqlPool`
    SELECT id, titel, dateiname, mime, inhalt, groesse, fuer_agent_ids, geloescht_am
      FROM fiaon_team_dateien WHERE id = ${id}
  `) as any[];
  return z ? (z as TeamDateiZeile) : null;
}
