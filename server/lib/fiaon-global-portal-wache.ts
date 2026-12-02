// ═══════════════════════════════════════════════════════════════════════════
// PORTAL-WACHE (E-544, 02.12.2026) — liest alle laufenden Global-Akten und meldet Widersprüche im Kundenportal
//
// Regeln und Sätze: shared/fiaon-global-portal-wache.ts (rein, geprüft in scripts/pruef-portal-wahrheit.ts).
// Alle sechs Stunden (server/routes.ts, tageslauf „global_portal_wache“). Je Akte höchstens EINE offene Aufgabe
// (Schlüssel global:<ref>:portal-wache) an die Zuständigkeit der Akte; liegt die bei der Leitungs-Anmeldung oder bei niemandem, an die
// Bestandsbetreuung (E-476). Der Text steht immer auf dem heutigen Stand; stimmt alles wieder, schließt der Lauf sie selbst.
// Neue Aufgaben nur 08:00–20:00 Berlin (eine Aufgabe schickt dem Team eine Mail); geschlossen wird jederzeit.
// Schreibt NIE ins Portal und schickt NIE eine Kundenmail. CRONS=aus schaltet ihn mit allen Läufen ab.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { portalWidersprueche, type PortalWacheAkte } from "@shared/fiaon-global-portal-wache";
import { imVersandfenster } from "@shared/fiaon-nicht-erreicht-nachfass";
import { globalChefMandatPfad, globalOfficeAuftragPfad } from "@shared/fiaon-global-wege";

const iso = (v: unknown): string | null => (v ? new Date(v as string).toISOString() : null);
const tag = (v: unknown): string | null => (v ? (v instanceof Date ? v.toISOString() : String(v)).slice(0, 10) : null);
/** jsonb als Objekt — auch wenn die Zeile es als JSON-Text trägt (Falle E-238). */
const obj = (v: unknown): Record<string, any> => { let x: unknown = v; for (let i = 0; i < 2 && typeof x === "string"; i++) { try { x = JSON.parse(x); } catch { return {}; } } return x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, any>) : {}; };

export async function portalWacheAkten(): Promise<(PortalWacheAkte & { zustaendig: unknown; firma: string })[]> {
  const akten = (await sqlPool`
    SELECT g.ref, g.status, g.gestartet_am, g.bezahlt_am, g.gesellschaft, g.gesellschaft_plus, g.zustaendig_agent_id, g.naechster_schritt, g.naechster_schritt_bis,
           EXISTS (SELECT 1 FROM fiaon_global_angebote a WHERE a.auftrag_ref = g.ref AND COALESCE(a.parameter->'bestand'->>'name', '') <> '') AS bestand
      FROM fiaon_global_auftraege g
     WHERE g.status IN ('bezahlt', 'gestartet') AND g.storniert_am IS NULL AND g.ist_test_am IS NULL ORDER BY g.id`) as any[];
  const aus: (PortalWacheAkte & { zustaendig: unknown; firma: string })[] = [];
  for (const g of akten) {
    const [schritte, nachrichten, dokumente] = await Promise.all([
      sqlPool`SELECT schluessel, status, hinweis, datum, beantragt_am, updated_at FROM fiaon_global_schritte WHERE ref = ${g.ref}`,
      sqlPool`SELECT von, created_at, gelesen_kunde_am, gelesen_fiaon_am FROM fiaon_global_nachrichten WHERE ref = ${g.ref}`,
      sqlPool`SELECT id, titel, pflicht_key, unterschrift_gefordert, unterschrieben_am FROM fiaon_global_dokumente WHERE ref = ${g.ref} AND geloescht_am IS NULL AND sichtbar_fuer_kunde AND (pflicht_key IS NOT NULL OR unterschrift_gefordert)`,
    ]) as any[][];
    const ges = obj(g.gesellschaft), plus = obj(g.gesellschaft_plus);
    aus.push({
      ref: String(g.ref), status: String(g.status), gestartetAm: iso(g.gestartet_am ?? g.bezahlt_am), bestand: !!g.bestand, zustaendig: g.zustaendig_agent_id, firma: String(ges.name ?? g.ref),
      gesellschaft: { name: ges.name ?? null, gegruendetAm: ges.gegruendetAm ?? null },
      plus: { ein: plus.ein ?? null, aktenzeichen: plus.aktenzeichen ?? null, usTelefon: plus.usTelefon ?? null, usAdresse: plus.usAdresse ?? null, vorGesellschaft: plus.vorGesellschaft ?? null },
      schritte: schritte.map((s) => ({ schluessel: String(s.schluessel), status: String(s.status), hinweis: s.hinweis ?? null, datum: tag(s.datum), beantragtAm: tag(s.beantragt_am), geaendertAm: iso(s.updated_at) })),
      nachrichten: nachrichten.map((n) => ({ von: String(n.von), am: iso(n.created_at) ?? "", gelesenKunde: iso(n.gelesen_kunde_am), gelesenFiaon: iso(n.gelesen_fiaon_am) })),
      dokumente: dokumente.map((d) => ({ id: Number(d.id), titel: d.titel ?? null, pflichtKey: d.pflicht_key, gefordert: !!d.unterschrift_gefordert, unterschriebenAm: iso(d.unterschrieben_am) })),
      naechster: { text: g.naechster_schritt ?? null, bis: tag(g.naechster_schritt_bis) }, ansprechpartner: g.zustaendig_agent_id != null,
    });
  }
  return aus;
}

/** Nur lesen: je Akte die Widersprüche (auch für scripts/portal-wache.ts). */
export async function portalWacheBericht(heute = berlinToday()): Promise<{ ref: string; firma: string; zustaendig: unknown; befunde: string[] }[]> {
  return (await portalWacheAkten()).map((a) => ({ ref: a.ref, firma: a.firma, zustaendig: a.zustaendig, befunde: portalWidersprueche(a, heute) }));
}

/** Bestandsbetreuung FIAON Global (E-476, 03.11.2026); die Einstellung global_portal_wache_agent_id geht vor. */
const BESTAND_AGENT_ID = 10;
/** An wen geht die Aufgabe? Nie aufs Board des Betreibers: Was hier steht, trägt das Team ein. */
async function wacheZiel(zustaendig: unknown): Promise<{ agentId: number | null }> {
  const { globalAufgabenZiel, globalEinstellungen } = await import("./fiaon-global-auftrag");
  const z = await globalAufgabenZiel(zustaendig);
  if (z.agentId && z.agentId === Number(zustaendig)) return { agentId: z.agentId };
  const [e] = (await sqlPool`SELECT value FROM fiaon_settings WHERE key = 'global_portal_wache_agent_id'`.catch(() => [])) as any[];
  const wunsch = Number(e?.value) > 0 ? Number(e.value) : BESTAND_AGENT_ID;
  const [a] = (await sqlPool`
    SELECT id FROM fiaon_agents WHERE id = ${wunsch} AND COALESCE(active, TRUE) = TRUE AND COALESCE(is_test_account, FALSE) = FALSE AND zugang_gesperrt_am IS NULL`.catch(() => [])) as any[];
  return { agentId: a ? Number(a.id) : (await globalEinstellungen()).zustaendigAgentId };
}

const tagDe = (heute: string): string => heute.split("-").reverse().join(".");
/** Der Aufgabentext: ein Absatz Anlass, die Befunde, der Klickweg. */
export function portalWacheText(befunde: string[], heute: string): string {
  return `Stand ${tagDe(heute)} — im Kundenportal stimmt etwas nicht oder ist nicht belegt:\n- ${befunde.join("\n- ")}\nSo geht es: Akte öffnen › Stationen. Nur eintragen, was belegt ist. Die Aufgabe schließt sich selbst, sobald alles stimmt.`;
}

export async function portalWacheLauf(jetzt = new Date()): Promise<{ akten: number; mitBefund: number; neu: number; geschlossen: number }> {
  const heute = berlinToday(jetzt);
  const tagsueber = imVersandfenster(jetzt);
  const bericht = await portalWacheBericht(heute);
  let neu = 0; let geschlossen = 0;
  for (const b of bericht) {
    const schluessel = `global:${b.ref}:portal-wache`;
    try {
      const [alt] = (await sqlPool`SELECT id, status, text FROM fiaon_betreiber_todos WHERE schluessel = ${schluessel} LIMIT 1`) as any[];
      const offen = !!alt && alt.status !== "erledigt";
      if (!b.befunde.length) {
        if (offen) {
          const { auftragErledigen } = await import("./fiaon-auftraege");
          if (await auftragErledigen(Number(alt.id), { art: "auto", von: "Portal-Wache", autorArt: "system", ereignis: "Portal-Wache", ergebnis: "Das Portal stimmt wieder." })) geschlossen++;
        }
        continue;
      }
      if (!tagsueber) continue;
      const titel = `Kundenportal prüfen: ${b.firma} (${b.befunde.length})`;
      const text = portalWacheText(b.befunde, heute);
      const bekannt = b.befunde.every((x) => String(alt?.text ?? "").includes(x));
      if (offen) {
        // Dieselben Befunde: nichts anfassen (keine neue Meldung). Weniger oder andere: Text auf den heutigen Stand; nur NEUES meldet sich als neu.
        if (bekannt && b.befunde.length === (String(alt.text ?? "").match(/^- /gm) ?? []).length) continue;
        await sqlPool`UPDATE fiaon_betreiber_todos SET titel = ${titel}, text = ${text}, agent_gelesen_am = CASE WHEN ${bekannt} THEN agent_gelesen_am END, neu_seit = CASE WHEN ${bekannt} THEN neu_seit ELSE NOW() END, updated_at = NOW() WHERE id = ${alt.id}`;
        if (!bekannt) neu++;
        continue;
      }
      // Neu — oder von Hand erledigt, obwohl es noch nicht stimmt: Am nächsten Tag ist der Text neu („Stand …“), dann öffnet sie wieder.
      const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
      const ziel = await wacheZiel(b.zustaendig);
      const r = await auftragFuerKunden({
        personId: null, ref: null, titel, text, dringend: true, schluessel, quelle: "global", bereich: "konten",
        autorName: "Portal-Wache", link: ziel.agentId ? globalOfficeAuftragPfad(b.ref) : globalChefMandatPfad(b.ref), anlageText: "Angelegt von der Portal-Wache (E-544).", ...ziel,
      });
      if (alt && r.id) await sqlPool`UPDATE fiaon_betreiber_todos SET titel = ${titel}, text = ${text}, updated_at = NOW() WHERE id = ${r.id}`;
      neu++;
    } catch (e) { console.error(`[PORTAL-WACHE] ${b.ref}:`, e); }
  }
  return { akten: bericht.length, mitBefund: bericht.filter((b) => b.befunde.length).length, neu, geschlossen };
}
