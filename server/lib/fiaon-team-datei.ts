// ═══════════════════════════════════════════════════════════════════════════
// TEAM-DATEIEN — ein PDF für bestimmte Mitarbeiter, geöffnet aus ihrer Aufgabe
// (Register E-553, 08.12.2026)
//
// VORHER: Eine Aufgabe (fiaon_betreiber_todos) kann nur einen Link tragen. Ein
// Tagesplan als PDF hatte keinen Ort in der Plattform — er ging per Mail oder Chat
// und war beim Durcharbeiten nicht dort, wo die Aufgabe steht.
// NACHHER: Im Chefbüro (/admin/todo) hängt Justin an eine übergebene Aufgabe ein PDF.
// Es liegt in fiaon_team_dateien, nur für die genannten Mitarbeiter (fuer_agent_ids).
// Die Aufgabe verlinkt RELATIV auf /api/fiaon/agent/team-datei/:id (teamDateiLink) —
// das Office-Cookie gilt nur für einen Host, ein relativer Link passt immer zur Anmeldung.
// Wer die Datei nicht sehen darf, bekommt 404 — so erfährt niemand, dass es sie gibt.
//
// Nachbesserung nach der Gegenprüfung (08.12.2026):
// - „Persönlich" heißt persönlich: KEINE Leitungs-Ausnahme mehr. Die Leitung im Office
//   (vertriebsleiter) sind genau die Mitarbeiter, die solche PDFs bekommen — mit der
//   Ausnahme hätten sie sich gegenseitig die Dateien öffnen können (fortlaufende ids).
//   Justin sieht die Dateien über GET /api/fiaon/admin/team-datei/:id hinter dem Admin-Tor.
// - Erst den Kopf lesen (ohne inhalt), dann die Rechte prüfen, erst danach den Inhalt:
//   kein Zeit-Seitenkanal, keine 15-MB-Lesungen für Fremde.
// - Zurückziehen setzt geloescht_am; danach öffnet niemand mehr die Datei.
// Nachbesserung 2 nach der zweiten Gegenprüfung (08.12.2026):
// - Die Admin-Routen verlangen die Stufe „inhaber“ (die Leitung hat auch einen Chefbüro-Zugang).
// - Die Ansichts-Sitzung („als Mitarbeiter ansehen“) öffnet keine Team-PDFs.
// - Kein Recht wächst still nach: Übergeben hängt niemanden mehr an (das alte Ergänzen ist weg).
//   Wer die Aufgabe neu bekommt, bekommt ein neu angehängtes PDF.
// - Jede Datei kennt ihre Aufgabe (todo_id): Zurückziehen/Löschen trifft nur die eigene Datei.
// - Zurückziehen leert den Inhalt (keine 15 MB persönlicher Inhalt für immer in der Datenbank).
// ═══════════════════════════════════════════════════════════════════════════
import { createHash } from "node:crypto";
import { sqlPool } from "./db-pool";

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
      geloescht_am TIMESTAMPTZ,
      todo_id INTEGER
    )
  `;
  await sqlPool`ALTER TABLE fiaon_team_dateien ADD COLUMN IF NOT EXISTS todo_id INTEGER`;
  tabelleDa = true;
}

export type TeamDateiEingabe = {
  titel: string;
  dateiname: string;
  buffer: Buffer;
  fuerAgentIds: number[];
  von?: string | null;
  /** Die Aufgabe, an der das PDF hängt — Zurückziehen und Löschen treffen nur diese Datei. */
  todoId?: number | null;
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
    const todoId = Number.isSafeInteger(Number(e.todoId)) && Number(e.todoId) > 0 ? Number(e.todoId) : null;
    const [z] = (await sqlPool`
      INSERT INTO fiaon_team_dateien (titel, dateiname, mime, inhalt, groesse, sha256, fuer_agent_ids, erstellt_von, todo_id)
      VALUES (${e.titel.trim()}, ${e.dateiname}, 'application/pdf', ${e.buffer}, ${e.buffer.length}, ${sha},
              ${ids}::int[], ${e.von ? String(e.von).slice(0, 120) : null}, ${todoId})
      RETURNING id
    `) as any[];
    return { ok: true, id: Number(z.id) };
  } catch (err) {
    console.error("[TEAM-DATEI] Ablage fehlgeschlagen:", (err as Error)?.message || "unbekannt");
    return { ok: false, error: "Die Datei konnte nicht gespeichert werden." };
  }
}

/**
 * REIN: darf dieser Mitarbeiter die Datei öffnen? Nur wer in fuer_agent_ids steht, nie gelöschte Dateien.
 * Absichtlich OHNE Leitungs-Ausnahme (Gegenprüfung 08.12.2026): Die Leitung im Office bekommt selbst
 * persönliche PDFs — sie darf die der anderen nicht sehen. Justin liest über die Admin-Route.
 */
export function teamDateiDarf(
  agent: { id: number } | null | undefined,
  datei: { fuer_agent_ids: unknown; geloescht_am: unknown } | null | undefined,
): boolean {
  if (!agent || !datei) return false;
  if (datei.geloescht_am !== null && datei.geloescht_am !== undefined) return false;
  const id = Number(agent.id);
  if (!Number.isSafeInteger(id) || id <= 0) return false;
  const ids = Array.isArray(datei.fuer_agent_ids) ? datei.fuer_agent_ids.map(Number) : [];
  return ids.includes(id);
}

const LINK_PRAEFIX = "/api/fiaon/agent/team-datei/";

/** REIN: der Link, den die Aufgabe trägt — relativ, damit er immer zum angemeldeten Host passt. */
export function teamDateiLink(id: number): string {
  return `${LINK_PRAEFIX}${Math.trunc(Number(id))}`;
}

/** REIN: die Datei-Kennung aus einem Aufgaben-Link, sonst null. */
export function teamDateiIdAusLink(link: unknown): number | null {
  const m = String(link ?? "").trim().match(/^\/api\/fiaon\/agent\/team-datei\/([1-9][0-9]{0,9})$/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isSafeInteger(n) && n <= 2_147_483_647 ? n : null;
}

/** REIN: die Kennung aus dem Pfad (:id) — nur ganze Zahl > 0 im INTEGER-Bereich, sonst 0. */
export function teamDateiIdAusPfad(roh: unknown): number {
  const t = String(roh ?? "");
  const n = /^[1-9][0-9]{0,9}$/.test(t) ? Number(t) : 0;
  return Number.isSafeInteger(n) && n > 0 && n <= 2_147_483_647 ? n : 0;
}

/** REIN: der Dateiname, den die Plattform selbst baut (nie den hochgeladenen Namen durchreichen). */
export function teamDateiNameFuerAufgabe(todoId: number, tagIso: string): string {
  const tag = /^\d{4}-\d{2}-\d{2}$/.test(tagIso) ? tagIso : "datum";
  return `aufgabe-${Math.trunc(Number(todoId)) || 0}-${tag}.pdf`;
}

/** REIN: sicherer Dateiname für Content-Disposition (nur ASCII, keine Anführungszeichen). */
export function teamDateiKopfName(dateiname: unknown): string {
  const n = String(dateiname ?? "").replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 120);
  return /\.pdf$/i.test(n) ? n : `${n || "datei"}.pdf`;
}

export type TeamDateiKopf = {
  id: number; titel: string; dateiname: string; groesse: number; fuer_agent_ids: number[]; geloescht_am: unknown; todo_id: number | null;
};

/** Liest nur den Kopf einer Datei (ohne Inhalt). null = gibt es nicht. */
export async function teamDateiKopfLesen(id: number): Promise<TeamDateiKopf | null> {
  await ensureTeamDateiTabelle();
  const [z] = (await sqlPool`
    SELECT id, titel, dateiname, groesse, fuer_agent_ids, geloescht_am, todo_id
      FROM fiaon_team_dateien WHERE id = ${id}
  `) as any[];
  return z ? (z as TeamDateiKopf) : null;
}

/** Liest den Inhalt — erst aufrufen, NACHDEM die Rechte geprüft sind. Nie für gelöschte Dateien. */
export async function teamDateiInhaltLesen(id: number): Promise<Buffer | null> {
  const [z] = (await sqlPool`
    SELECT inhalt FROM fiaon_team_dateien WHERE id = ${id} AND geloescht_am IS NULL
  `) as any[];
  if (!z || z.inhalt == null) return null;
  return Buffer.isBuffer(z.inhalt) ? z.inhalt : Buffer.from(z.inhalt as any);
}

/**
 * Zieht eine Datei zurück (geloescht_am = jetzt) und leert ihren Inhalt. Mit todoId nur, wenn die Datei zu GENAU
 * dieser Aufgabe gehört — ein in eine andere Aufgabe kopierter Link zieht nie die fremde Datei zurück.
 * true = war da und ist jetzt zurückgezogen.
 */
export async function teamDateiZurueckziehen(id: number, todoId?: number | null): Promise<boolean> {
  await ensureTeamDateiTabelle();
  const nurAufgabe = Number.isSafeInteger(Number(todoId)) && Number(todoId) > 0 ? Number(todoId) : null;
  const z = (await sqlPool`
    UPDATE fiaon_team_dateien SET geloescht_am = NOW(), inhalt = '\\x'::bytea, groesse = 0
     WHERE id = ${id} AND geloescht_am IS NULL AND (${nurAufgabe}::int IS NULL OR todo_id = ${nurAufgabe}::int)
     RETURNING id
  `) as any[];
  return z.length > 0;
}
