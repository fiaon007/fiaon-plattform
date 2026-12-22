// Netz- und Anzeige-Helfer der Partner-Akte (E-425; seit E-627 eigene Datei, weil Akte und E-Mail-Reiter sie teilen).
import { API } from "./chef-teile";

export type Antwort = { ok: boolean; error?: string; meldung?: string; [k: string]: any };

export async function holen(pfad: string): Promise<Antwort> {
  try {
    const r = await fetch(`${API}${pfad}`, { credentials: "include" });
    const j = await r.json().catch(() => null);
    if (r.status === 401) return { ok: false, error: "Die Anmeldung ist abgelaufen. Bitte neu anmelden." };
    return j ?? { ok: false, error: `Antwort ${r.status} ohne Inhalt.` };
  } catch { return { ok: false, error: "Keine Verbindung zum Server." }; }
}
export async function senden(pfad: string, body: unknown): Promise<Antwort> {
  try {
    const r = await fetch(`${API}${pfad}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
    return (await r.json().catch(() => null)) ?? { ok: false, error: `Antwort ${r.status} ohne Inhalt.` };
  } catch { return { ok: false, error: "Keine Verbindung zum Server." }; }
}
export async function hochladen(pfad: string, form: FormData): Promise<Antwort> {
  try {
    const r = await fetch(`${API}${pfad}`, { method: "POST", credentials: "include", body: form });
    return (await r.json().catch(() => null)) ?? { ok: false, error: `Antwort ${r.status} ohne Inhalt.` };
  } catch { return { ok: false, error: "Keine Verbindung zum Server." }; }
}
export const groesse = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toLocaleString("de-DE", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
