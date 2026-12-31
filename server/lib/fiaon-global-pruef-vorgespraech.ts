// ═══════════════════════════════════════════════════════════════════════════
// E-570 (14.12.2026) — PRÜFUNG MIT VORGESPRÄCH (Server): Notizen aus der Cockpit-Karte lesen, KI-Einschätzung holen,
// nach Justins Entscheidung den Auftrag „Ergebnis melden“ an die Gesprächsperson legen.
// E-681: dazu WhatsApp-Verlauf, Bildunterschriften und PDFs des Kunden (fiaon-global-pruef-whatsapp.ts).
// Regeln und Texte: shared/fiaon-global-pruef-vorgespraech.ts. Wirft nie nach außen (jede Funktion fängt selbst).
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import {
  EINSCHAETZUNG_SYSTEM, VORGESPRAECH_ERGEBNISSE, VORGESPRAECH_LEER, einschaetzungEingabe, einschaetzungLesen, einschaetzungRegel,
  ergebnisAuftrag, ergebnisSchluessel, mitPruefpunkten, type PruefEinschaetzung, type PruefFall, type Vorgespraech,
} from "@shared/fiaon-global-pruef-vorgespraech";

type Lauf = typeof sqlPool;
export const PRUEF_DIENST = "global-pruefung";
/** E-681: vorher gpt-4o-mini (OPENAI_MODEL) → das Modell, mit dem auch Mara und das Lead-Dossier lesen. Notfall-Weiche: PRUEF_MODELL. */
const MODELL = () => process.env.PRUEF_MODELL || "gpt-5.5";
/** Fällt das Modell aus (abgeschaltet, unlesbare Antwort), liest einmal das kleine. */
const MODELL_ERSATZ = "gpt-4.1-mini";
/** E-681: höchstens so viel Dollar am Tag für die Einschätzung (rund 40 Fälle) — danach gilt die Regel mit den festen Prüfpunkten. */
export const PRUEF_DECKEL_USD = 3;
/** So lange darf die KI lesen (erster Versuch, Ersatz) — Justins Mail wartet darauf. */
const KI_FRIST_MS = 45_000, KI_FRIST_ERSATZ_MS = 25_000;

/** Antworten aus dem Lead-Dossier (jsonb, ggf. als Text gespeichert — Falle E-238). */
function antwortenAus(v: unknown): { frage: string; antwort: string }[] {
  let x: unknown = v;
  for (let i = 0; i < 2 && typeof x === "string"; i++) { try { x = JSON.parse(x); } catch { x = null; } }
  return (Array.isArray(x) ? x : [])
    .map((a: any) => ({ frage: String(a?.frage ?? "").trim(), antwort: String(a?.antwort ?? "").trim() }))
    .filter((a) => a.frage && a.antwort);
}

/** Was wir vor dem Auftrag über den Kunden wissen: Formular-Antworten und die Notizen der Cockpit-Karte (über die E-Mail-Adresse). */
export async function vorgespraechLesen(email: string, lauf: Lauf = sqlPool): Promise<Vorgespraech> {
  const e = String(email ?? "").trim().toLowerCase();
  if (!e) return VORGESPRAECH_LEER;
  try {
    const [a] = (await lauf`
      SELECT a.id, w.firma_id
        FROM fiaon_anfragen a LEFT JOIN fiaon_lead_weg w ON w.anfrage_id = a.id
       WHERE lower(a.email) = ${e} AND COALESCE(a.ist_test, FALSE) = FALSE
       ORDER BY (w.firma_id IS NOT NULL) DESC, a.id DESC LIMIT 1`) as any[];
    if (!a) return VORGESPRAECH_LEER;
    const anfrageId = Number(a.id);
    const firmaId = a.firma_id != null ? Number(a.firma_id) : null;
    const [d] = (await lauf`SELECT antworten FROM fiaon_lead_dossier WHERE anfrage_id = ${anfrageId} ORDER BY id DESC LIMIT 1`.catch(() => [])) as any[];
    const notizen = firmaId
      ? ((await lauf`
          SELECT notiz, agent_name, created_at, ergebnis FROM fiaon_firmen_log
           WHERE firma_id = ${firmaId} AND ergebnis = ANY(${VORGESPRAECH_ERGEBNISSE as unknown as string[]}) AND COALESCE(notiz, '') <> ''
           ORDER BY created_at DESC LIMIT 10`.catch(() => [])) as any[])
          .map((n) => ({ text: String(n.notiz), wer: String(n.agent_name || "Team"), am: new Date(n.created_at).toISOString(), art: String(n.ergebnis) }))
      : [];
    return { anfrageId, firmaId, antworten: antwortenAus(d?.antworten), notizen };
  } catch (x) {
    console.error("[PRUEF-VORGESPRAECH] Lesen:", String(x).slice(0, 160));
    return VORGESPRAECH_LEER;
  }
}

/** Ein Aufruf an die KI, mit gebuchten Kosten. null = keine brauchbare Antwort; eine Pause oder leere Kasse wirft (KiPausiertFehler). */
async function kiFragen(modell: string, eingabe: string, fristMs: number): Promise<PruefEinschaetzung | null> {
  const ki = await import("./fiaon-ki-pause");
  const { nutzungMerken } = await import("./fiaon-postmeister-schema");
  const start = Date.now();
  const buchen = (o: { ok: boolean; usage?: unknown; modell?: string; fehler?: string }) =>
    nutzungMerken({ dienst: PRUEF_DIENST, modell: o.modell ?? modell, usage: o.usage as any, dauerMs: Date.now() - start, ok: o.ok, fehler: o.fehler ?? null }).catch(() => {});
  const gross = /^gpt-5/.test(modell);
  try {
    const res = await ki.openaiFetch(PRUEF_DIENST, "/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${ki.kiSchluessel()}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: modell,
        // Die gpt-5-Familie kennt weder temperature noch max_tokens; das Nachdenken zählt in die Obergrenze.
        ...(gross ? { reasoning_effort: "low", max_completion_tokens: 4_000 } : { temperature: 0.2, max_tokens: 1_600 }),
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: EINSCHAETZUNG_SYSTEM }, { role: "user", content: eingabe }],
      }),
      signal: AbortSignal.timeout(fristMs),
    });
    if (!res.ok) { await buchen({ ok: false, fehler: `HTTP ${res.status}` }); return null; }
    const j = (await res.json()) as any;
    const e = einschaetzungLesen(String(j?.choices?.[0]?.message?.content ?? ""), eingabe);
    await buchen({ ok: !!e, usage: j?.usage, modell: String(j?.model ?? modell), ...(e ? {} : { fehler: "Antwort nicht lesbar" }) });
    return e;
  } catch (x) {
    if (ki.istKiPause(x)) throw x;
    await buchen({ ok: false, fehler: String((x as Error)?.message ?? x).slice(0, 200) });
    console.error(`[PRUEF-VORGESPRAECH] KI (${modell}):`, String(x).slice(0, 160));
    return null;
  }
}

/**
 * Die Einschätzung: KI, wenn sie bereit ist — sonst (Pause, kein Schlüssel, Tagesdeckel, Fehler, unlesbare Antwort) die Regel.
 * E-681: Die festen Prüfpunkte liegen immer dabei, auch ohne KI.
 */
export async function pruefEinschaetzung(f: PruefFall): Promise<PruefEinschaetzung> {
  const regel = mitPruefpunkten(einschaetzungRegel(f), f);
  // Rot nach den Regeln (falsches Land) bleibt rot — dafür braucht es keine KI.
  if (regel.ampel === "rot") return regel;
  try {
    const ki = await import("./fiaon-ki-pause");
    if (!ki.kiLesenMoeglich() || (await ki.kiPausiert())) return regel;
    const { kostenHeute } = await import("./fiaon-postmeister-schema");
    if ((await kostenHeute(PRUEF_DIENST).catch(() => 0)) >= PRUEF_DECKEL_USD) { console.warn("[PRUEF-VORGESPRAECH] Tagesdeckel erreicht, Einschätzung nach Regeln."); return regel; }
    const eingabe = einschaetzungEingabe(f);
    const e = (await kiFragen(MODELL(), eingabe, KI_FRIST_MS)) ?? (await kiFragen(MODELL_ERSATZ, eingabe, KI_FRIST_ERSATZ_MS));
    return e ? mitPruefpunkten(e, f) : regel;
  } catch (x) {
    console.error("[PRUEF-VORGESPRAECH] KI:", String(x).slice(0, 160));
    return regel;
  }
}

/** Die Gesprächsperson („Gespräche führt“ im Chefbüro, sonst die zuständige Person): Konto, Name, Mail. */
export async function gespraechsperson(lauf: Lauf = sqlPool): Promise<{ id: number; name: string; email: string | null; istGruender: boolean } | null> {
  try {
    const k = await (await import("./fiaon-lead-weg")).globalKalenderPerson(lauf);
    const id = Number((k?.person as any)?.id);
    if (!Number.isInteger(id) || id <= 0) return null;
    const [a] = (await lauf`SELECT name, email FROM fiaon_agents WHERE id = ${id} AND active = TRUE LIMIT 1`) as any[];
    if (!a) return null;
    return { id, name: String(a.name || (k.person as any)?.name || "Team"), email: a.email ? String(a.email) : null, istGruender: Number(k.gruenderId) === id };
  } catch (x) {
    console.error("[PRUEF-VORGESPRAECH] Gesprächsperson:", String(x).slice(0, 160));
    return null;
  }
}

/**
 * Nach Justins Entscheidung: Auftrag „Ergebnis melden“ an die Gesprächsperson (idempotent über den Schlüssel). Ist die Gesprächsperson
 * Justin selbst, gibt es keinen Auftrag (er hat es eben entschieden). Wirft nie.
 */
export async function ergebnisMeldenAuftrag(e: { angebotRef: string; name: string; personId: number | null; angenommen: boolean; mailRaus: boolean; link?: string | null; stufe?: "auftrag" | "anfrage" }): Promise<number | null> {
  try {
    const gp = await gespraechsperson();
    if (!gp || gp.istGruender) return null;
    // E-584: „anfrage“ = Prüfung VOR dem Auftrag (Knopf „Prüfung starten“) — dann „freigegeben“ statt „angenommen“.
    const t = ergebnisAuftrag({ angenommen: e.angenommen, name: e.name, ref: e.angebotRef, mailRaus: e.mailRaus, ...(e.stufe ? { stufe: e.stufe } : {}) });
    const ergebnisWort = e.stufe === "anfrage" ? (e.angenommen ? "freigegeben (Prüfung vor dem Auftrag, E-584)" : "nicht freigegeben (Prüfung vor dem Auftrag, E-584)") : (e.angenommen ? "angenommen" : "nicht angenommen");
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    const r = await auftragFuerKunden({
      personId: e.personId, ref: null, agentId: gp.id, vorrang: true, dringend: true,
      titel: t.titel, text: t.text, schluessel: ergebnisSchluessel(e.angebotRef), quelle: "global", bereich: "konten",
      autorName: "FIAON Global", ...(e.link ? { link: e.link } : {}), anlageText: `Ergebnis der Prüfung: ${ergebnisWort} (E-570).`,
    } as any);
    return r?.id ? Number(r.id) : null;
  } catch (x) {
    console.error(`[PRUEF-VORGESPRAECH] ${e.angebotRef}: Auftrag „Ergebnis melden“:`, String(x).slice(0, 160));
    return null;
  }
}
