// E-611 (21.12.2026): Der eine Schreibweg der Seite „Leads anrufen“ — wirft nie, meldet immer einen Satz.
import { useEffect, useState } from "react";
import type { DialerKey, DialerLead } from "@shared/fiaon-global-dialer";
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
/** Ein kurzes Wort an den Server, auf das niemand wartet — auch beim Verlassen der Seite noch. */
export function melden(pfad: string, body: unknown): void {
  try { void fetch(`${API}${pfad}`, { method: "POST", credentials: "include", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => {}); } catch { /* egal */ }
}

// ── DER EINE LEAD, im Voraus geladen ────────────────────────────────────────
// Kamen Website, Angebot und Verlauf erst nach, rutschte „Anrufen“ unter dem Finger weg. Der nächste Lead liegt deshalb schon bereit, wenn Justin
// weitergeht. Was aus dem Vorrat kommt, wird trotzdem gleich frisch nachgelesen.
const VORRAT_MS = 3 * 60_000;
const vorrat = new Map<string, { am: number; lead: DialerLead }>();
const unterwegs = new Set<string>();
const ausVorrat = (key: string | null): DialerLead | null => { const v = key ? vorrat.get(key) : undefined; return v && Date.now() - v.am < VORRAT_MS ? v.lead : null; };
const leadHolen = (key: DialerKey) => holen<{ ok: true; lead: DialerLead; angefragt?: string | null }>(`${DIENST}/lead/${key}`);
function einlagern(lead: DialerLead): void { if (vorrat.size > 60) vorrat.clear(); vorrat.set(lead.key, { am: Date.now(), lead }); }
export function vorladen(key: DialerKey | null): void {
  if (!key || ausVorrat(key) || unterwegs.has(key)) return;
  unterwegs.add(key);
  void leadHolen(key).then((r) => { if (r.ok && r.daten.lead.key === key) einlagern(r.daten.lead); }).finally(() => unterwegs.delete(key));
}
/**
 * Der Lead zu diesem Schlüssel — nie der vorige: ein falscher Name über der richtigen Nummer wäre das Schlimmste. `umgezogen`: Ein Angebot hat
 * inzwischen eine Karte, der Lead steht jetzt unter diesem Schlüssel.
 */
export function useLead(key: DialerKey | null): { lead: DialerLead | null; fehler: string | null; umgezogen: DialerKey | null; neu: () => void } {
  const [stand, setStand] = useState<{ key: DialerKey; lead: DialerLead | null; fehler: string | null; umgezogen: DialerKey | null } | null>(null);
  const [runde, setRunde] = useState(0);
  useEffect(() => {
    if (!key) return;
    let weg = false;
    void leadHolen(key).then((r) => {
      if (weg) return;
      if (!r.ok) { setStand((s) => ({ key, lead: s?.key === key ? s.lead : ausVorrat(key), fehler: r.error, umgezogen: null })); return; }
      einlagern(r.daten.lead);
      const da = r.daten.lead.key === key;
      setStand({ key, lead: da ? r.daten.lead : null, fehler: null, umgezogen: !da && r.daten.angefragt === key ? r.daten.lead.key : null });
    });
    return () => { weg = true; };
  }, [key, runde]);
  const hier = stand?.key === key ? stand : null;
  return { lead: hier ? hier.lead : ausVorrat(key), fehler: hier?.fehler ?? null, umgezogen: hier?.umgezogen ?? null, neu: () => setRunde((r) => r + 1) };
}
