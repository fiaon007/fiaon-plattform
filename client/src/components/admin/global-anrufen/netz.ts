// E-611 (21.12.2026): Der eine Schreibweg der Seite „Leads anrufen“ — wirft nie, meldet immer einen Satz.
import { API } from "../chef-teile";

export const PFAD = "/chef/s/global-anrufen";
export const DIENST = "/chef/global-anrufen";
export type Antwort = { ok: boolean; status?: number; error?: string; meldung?: string } & Record<string, any>;

export async function senden(pfad: string, body: unknown = {}): Promise<Antwort> {
  try {
    const r = await fetch(`${API}${pfad}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j?.ok) return { ok: false, status: r.status, error: j?.error || (r.status === 401 ? "Die Anmeldung ist abgelaufen. Bitte neu anmelden." : `Das hat nicht geklappt (${r.status}).`) };
    return j;
  } catch { return { ok: false, error: "Keine Verbindung. Nichts gespeichert." }; }
}
/** Eine Notiz ohne Ergebnis — an die Karte, sonst an das Angebot. */
export function notizSichern(z: { firmaId: number | null; angebotId: number | null }, text: string): Promise<Antwort> {
  return z.firmaId ? senden(`/agent/firmen/${z.firmaId}/notiz`, { text })
    : senden("/chef/global-lage/notiz", { bezugArt: "angebot", bezugId: String(z.angebotId), art: "notiz", text });
}
export async function holen<T>(pfad: string): Promise<{ ok: true; daten: T } | { ok: false; error: string }> {
  try {
    const r = await fetch(`${API}${pfad}`, { credentials: "include" });
    const j = await r.json().catch(() => null);
    return r.ok && j?.ok ? { ok: true, daten: j as T } : { ok: false, error: j?.error || `Das ließ sich nicht laden (${r.status}).` };
  } catch { return { ok: false, error: "Keine Verbindung zum Server." }; }
}
