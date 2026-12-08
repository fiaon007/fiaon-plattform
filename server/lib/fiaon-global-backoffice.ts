// ═══════════════════════════════════════════════════════════════════════════
// E-554 (08.12.2026): BACK OFFICE FÜR FIAON GLOBAL + ERGEBNIS AN OFFENEN ANGEBOTEN — DATENBANK-TEIL
//
// Die reinen Regeln stehen in shared/fiaon-global-backoffice.ts (Einstellung, Stationen, „wartet auf mich“,
// Kontakt ohne sensible Daten, Ergebnis → Cockpit, Kartenzuordnung), der Zugriff in
// server/lib/fiaon-global-bereich-regeln.ts. Hier läuft, was die Datenbank braucht:
//
//   backofficeAgentIds()        wer in der Einstellung `global_backoffice_agent_ids` steht (60 s gemerkt)
//   backofficeListe(agentId)    (A) alle laufenden Global-Aufträge mit Stationen, nächstem Schritt, eigenen Aufgaben
//   angeboteOffen()             (B) offene Angebote (ohne Kooperation, ohne Akte) mit Kontakt und letztem Ergebnis
//   angebotKontaktSpeichern()   (B) Ergebnis als interner Verlauf am Angebot — und, wenn zuordenbar, über denselben
//                               Weg wie der Ergebnis-Knopf der Cockpit-Karte (firmaAnrufSpeichern/firmaNotizSpeichern)
//
// Datensparsam: Die Liste (A) nennt keine Beträge, keine E-Mail und keine Telefonnummer des Kunden. Die Liste (B)
// nennt nur Name, Firma, E-Mail und Telefon — nie Geburtsdatum, Anschrift oder Ausweise aus dem Angebot. Der
// Verlauf am Angebot erscheint nur in Sichten des Teams, nie auf der Angebotsseite des Kunden.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { globalBereichListe } from "./fiaon-global-bereich";
import {
  BACKOFFICE_SETTING, BACKOFFICE_STATIONEN, angebotArt, angebotKontakt, backofficeIdsLesen, backofficeOffen, cockpitErgebnisAus,
  cockpitLink, karteZuordnen, kontaktErgebnisLesen, telefonSchluessel, wartetAufMich, KONTAKT_TEXT, type KontaktErgebnis,
} from "../../shared/fiaon-global-backoffice";
import { GLOBAL_FAHRPLAN, globalSchrittTitel } from "../../shared/fiaon-global-mandat";
import { naechsteStation, zaehlendeStationen } from "../../shared/fiaon-global-als-naechstes";
import { gruendungLink, GRUENDUNG_STATION } from "../../shared/fiaon-global-gruendung-auftrag";
import { globalOfficeAuftragPfad } from "../../shared/fiaon-global-wege";

const iso = (d: unknown): string | null => {
  if (!d) return null;
  const x = d instanceof Date ? d : new Date(String(d));
  return Number.isNaN(x.getTime()) ? null : x.toISOString();
};
/** Ein reines Datum (DATE-Spalte) als JJJJ-MM-TT — ohne Umweg über die Zeitzone des Rechners. */
const isoTag = (d: unknown): string | null => {
  if (!d) return null;
  if (d instanceof Date) return Number.isNaN(d.getTime()) ? null : berlinToday(d);
  const s = String(d);
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
};
function alsObjekt(roh: unknown): Record<string, any> {
  let v: unknown = roh;
  for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return {}; } }
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, any>) : {};
}
function alsListe(roh: unknown): any[] {
  let v: unknown = roh;
  for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return []; } }
  return Array.isArray(v) ? v : [];
}

// ── WER GEHÖRT ZUM BACK OFFICE? ──────────────────────────────────────────────
const MERKER_MS = 60_000;
let merker: { ids: number[]; am: number } | null = null;
/** Die Mitarbeiter-Nummern aus der Einstellung. Fehlt sie oder ist sie kaputt: niemand. 60 Sekunden gemerkt. */
export async function backofficeAgentIds(): Promise<number[]> {
  if (merker && Date.now() - merker.am < MERKER_MS) return merker.ids;
  const [z] = (await sqlPool`SELECT value FROM fiaon_settings WHERE key = ${BACKOFFICE_SETTING} LIMIT 1`.catch(() => [])) as any[];
  const ids = backofficeIdsLesen(z?.value);
  merker = { ids, am: Date.now() };
  return ids;
}
export async function istBackoffice(agentId: number | null | undefined): Promise<boolean> {
  const id = Number(agentId);
  if (!Number.isInteger(id) || id <= 0) return false;
  return (await backofficeAgentIds()).includes(id);
}

// ── (A) DIE LISTE DES BACK OFFICE ────────────────────────────────────────────
export interface BackofficeZeile {
  ref: string;
  firma: string;
  kunde: string;
  bezahltAm: string | null;
  stationen: { k: string; s: string; titel: string; backoffice: boolean }[];
  naechsteStation: { k: string; s: string; titel: string } | null;
  offenBeiUns: { k: string; titel: string }[];
  naechsterSchritt: { text: string; bis?: string } | null;
  naechsteFrist: { titel: string; faelligAm: string } | null;
  meineAufgaben: { id: number; titel: string; faelligAm: string | null; link: string | null }[];
  gruendungOffen: boolean;
  wartetAufMich: boolean;
  aktenLink: string;
  gruendungLink: string;
}

/**
 * Alle LAUFENDEN Global-Aufträge (bezahlt oder gestartet, ohne Test). Dazu in je EINER Abfrage: der Stand der
 * Stationen und die offenen Aufgaben dieser Person zu diesen Akten. Reihenfolge: „wartet auf mich“ zuerst, dann
 * der am längsten bezahlte.
 */
export async function backofficeListe(agentId: number): Promise<BackofficeZeile[]> {
  const alle = await globalBereichListe({ agentId, alle: true });
  const laufend = alle.filter((z) => z.status === "bezahlt" || z.status === "gestartet");
  if (!laufend.length) return [];
  const refs = laufend.map((z) => String(z.ref));
  const { ensureGlobalMandat } = await import("./fiaon-global-mandat");
  await ensureGlobalMandat().catch(() => {});
  const [extra, stand, aufgaben] = await Promise.all([
    sqlPool`SELECT ref, ist_test_am, ansprechpartner FROM fiaon_global_auftraege WHERE ref = ANY(${refs})`.catch(() => []) as Promise<any[]>,
    sqlPool`
      SELECT ref, COALESCE(json_agg(json_build_object('k', schluessel, 's', status)), '[]'::json) AS stand
        FROM fiaon_global_schritte WHERE ref = ANY(${refs}) GROUP BY ref`.catch(() => []) as Promise<any[]>,
    sqlPool`
      SELECT id, ref, titel, faellig_am, link FROM fiaon_betreiber_todos
       WHERE ref = ANY(${refs}) AND zustaendig_art = 'agent' AND zustaendig_agent_id = ${agentId} AND status <> 'erledigt'
       ORDER BY faellig_am ASC NULLS LAST, id ASC`.catch(() => []) as Promise<any[]>,
  ]);
  const extraJe = new Map(extra.map((x) => [String(x.ref), x]));
  const standJe = new Map(stand.map((x) => [String(x.ref), alsListe(x.stand).map((s: any) => ({ k: String(s?.k ?? ""), s: String(s?.s ?? "offen") }))]));
  const aufgabenJe = new Map<string, BackofficeZeile["meineAufgaben"]>();
  for (const a of aufgaben) {
    const r = String(a.ref);
    aufgabenJe.set(r, [...(aufgabenJe.get(r) ?? []), { id: Number(a.id), titel: String(a.titel || "Aufgabe").slice(0, 200), faelligAm: isoTag(a.faellig_am), link: a.link ? String(a.link) : null }]);
  }
  const bo = new Set<string>(BACKOFFICE_STATIONEN);
  const zeilen: BackofficeZeile[] = [];
  for (const z of laufend) {
    const ref = String(z.ref);
    const x = extraJe.get(ref);
    if (x?.ist_test_am) continue;
    const ap = alsObjekt(x?.ansprechpartner);
    const st = standJe.get(ref) ?? [];
    const je = new Map(st.map((s) => [s.k, s.s]));
    // Angelegte Stationen tragen ein Änderungszeichen, fehlende gelten als offen (wie die Mandatsliste, E-455).
    const voll = GLOBAL_FAHRPLAN.map((v) => ({ schluessel: v.schluessel, status: je.get(v.schluessel) ?? "offen", geaendertAm: je.has(v.schluessel) ? "ja" : null }));
    const naechste = naechsteStation(voll);
    const meine = aufgabenJe.get(ref) ?? [];
    const offen = backofficeOffen(st);
    const articles = je.get(GRUENDUNG_STATION) ?? "offen";
    const schritt = z.naechsterSchritt as { text: string; bis?: string } | undefined;
    const frist = z.naechsteFrist as { titel: string; faelligAm: string } | undefined;
    zeilen.push({
      ref,
      firma: String(z.firma || "—"),
      kunde: [ap.vorname, ap.nachname].map((t) => String(t ?? "").trim()).filter(Boolean).join(" ") || String(ap.name ?? "").trim() || "—",
      bezahltAm: typeof z.bezahltAm === "string" ? z.bezahltAm : null,
      stationen: zaehlendeStationen(voll).map((s) => ({ k: s.schluessel, s: s.status, titel: globalSchrittTitel(s.schluessel, "de"), backoffice: bo.has(s.schluessel) })),
      naechsteStation: naechste ? { k: naechste.schluessel, s: naechste.status, titel: globalSchrittTitel(naechste.schluessel, "de") } : null,
      offenBeiUns: offen.map((k) => ({ k, titel: globalSchrittTitel(k, "de") })),
      naechsterSchritt: schritt?.text ? { text: schritt.text, ...(schritt.bis ? { bis: schritt.bis } : {}) } : null,
      naechsteFrist: frist?.titel ? { titel: frist.titel, faelligAm: frist.faelligAm } : null,
      meineAufgaben: meine,
      gruendungOffen: articles === "offen" || articles === "in_arbeit",
      wartetAufMich: wartetAufMich({ meineAufgaben: meine.length, stand: st }),
      aktenLink: globalOfficeAuftragPfad(ref),
      gruendungLink: gruendungLink(ref),
    });
  }
  return zeilen.sort((a, b) => Number(b.wartetAufMich) - Number(a.wartetAufMich) || String(a.bezahltAm ?? "9").localeCompare(String(b.bezahltAm ?? "9")));
}

// ── (B) OFFENE ANGEBOTE ──────────────────────────────────────────────────────
interface KartenKandidat { id: number; personId: number | null; email: string | null; telefon: string | null; updatedAt: string | null }

/** Alle Karten, die zu einer der Personen, Mails oder Telefonnummern passen könnten — EINE Abfrage. */
async function kartenKandidaten(personIds: number[], mails: string[], tel9: string[]): Promise<KartenKandidat[]> {
  if (!personIds.length && !mails.length && !tel9.length) return [];
  const rows = (await sqlPool`
    SELECT id, person_id, email, telefon, updated_at FROM fiaon_firmen_leads
     WHERE person_id = ANY(${personIds.length ? personIds : [0]}::int[])
        OR LOWER(COALESCE(email, '')) = ANY(${mails.length ? mails : ["-"]})
        OR RIGHT(REGEXP_REPLACE(COALESCE(telefon, ''), '\\D', '', 'g'), 9) = ANY(${tel9.length ? tel9 : ["-"]})
     ORDER BY updated_at DESC
     LIMIT 2000`.catch(() => [])) as any[];
  return rows.map((r) => ({ id: Number(r.id), personId: r.person_id != null ? Number(r.person_id) : null, email: r.email ? String(r.email) : null, telefon: r.telefon ? String(r.telefon) : null, updatedAt: iso(r.updated_at) }));
}

/** Die Grundabfrage: offen, ohne Akte, ohne Kooperation. `nurId` = genau dieses Angebot. */
async function angeboteLesen(nurId: number | null): Promise<any[]> {
  const { ensureAngebotTabellen } = await import("./fiaon-global-angebot");
  await ensureAngebotTabellen();
  return (await sqlPool`
    SELECT a.id, a.angebot_ref, a.fassung, a.status, a.kunde, a.gueltig_bis, a.person_id, a.schalter, a.created_at,
           p.primary_phone, p.primary_email,
           (SELECT e FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.verlauf) = 'array' THEN a.verlauf ELSE '[]'::jsonb END) e
             WHERE e->>'art' = 'kontakt' ORDER BY e->>'am' DESC LIMIT 1) AS letzter_kontakt
      FROM fiaon_global_angebote a
      LEFT JOIN fiaon_persons p ON p.id = a.person_id
     WHERE a.status = 'offen' AND a.auftrag_ref IS NULL AND a.fassung NOT LIKE 'IA-KOOP%'
       AND NOT EXISTS (SELECT 1 FROM fiaon_global_auftraege g WHERE g.angebot_id = a.id)
       AND (${nurId}::int IS NULL OR a.id = ${nurId}::int)
     ORDER BY a.gueltig_bis ASC, a.created_at DESC
     LIMIT 300`) as any[];
}

/** Kontakt einer Zeile: aus dem Angebot, ersatzweise aus der Person (nur Telefon und E-Mail). */
function kontaktAus(a: any): { name: string; firma: string | null; email: string | null; telefon: string | null } {
  const k = angebotKontakt(a.kunde);
  const mailP = String(a.primary_email ?? "").trim().toLowerCase();
  const telP = String(a.primary_phone ?? "").trim();
  return {
    ...k,
    email: k.email ?? (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mailP) ? mailP.slice(0, 200) : null),
    telefon: k.telefon ?? (telP.replace(/[^0-9+]/g, "").length >= 6 ? telP.slice(0, 40) : null),
  };
}

export interface AngebotOffenZeile {
  id: number; angebotRef: string; art: string;
  kunde: string; firma: string | null; email: string | null; telefon: string | null;
  gueltigBis: string | null; abgelaufen: boolean;
  letztesErgebnis: { am: string; ergebnis: KontaktErgebnis | null; text: string; wer: string; notiz: string | null; rueckrufUm: string | null } | null;
  firmaId: number | null; cockpitLink: string | null;
}

export async function angeboteOffen(): Promise<AngebotOffenZeile[]> {
  const rows = await angeboteLesen(null);
  if (!rows.length) return [];
  const { angebotStatusAus } = await import("./fiaon-global-angebot");
  const kontakte = rows.map(kontaktAus);
  const pids = Array.from(new Set(rows.map((a) => Number(a.person_id)).filter((n) => Number.isInteger(n) && n > 0)));
  const mails = Array.from(new Set(kontakte.map((k) => k.email).filter((m): m is string => !!m)));
  const tel9 = Array.from(new Set(kontakte.map((k) => telefonSchluessel(k.telefon)).filter((t): t is string => !!t)));
  const karten = await kartenKandidaten(pids, mails, tel9);
  const heute = berlinToday();
  return rows.map((a, i) => {
    const k = kontakte[i];
    const personId = a.person_id != null ? Number(a.person_id) : null;
    const karte = karteZuordnen({ personId, email: k.email, telefon: k.telefon }, karten);
    const lk = alsObjekt(a.letzter_kontakt);
    return {
      id: Number(a.id), angebotRef: String(a.angebot_ref), art: angebotArt(a.fassung),
      kunde: k.name, firma: k.firma, email: k.email, telefon: k.telefon,
      gueltigBis: isoTag(a.gueltig_bis),
      abgelaufen: angebotStatusAus({ status: a.status, gueltig_bis: a.gueltig_bis, schalter: a.schalter }, heute) === "abgelaufen",
      letztesErgebnis: lk.am ? {
        am: String(lk.am), ergebnis: kontaktErgebnisLesen(lk.ergebnis), text: String(lk.was ?? ""), wer: String(lk.wer ?? ""),
        notiz: lk.notiz ? String(lk.notiz) : null, rueckrufUm: lk.rueckrufUm ? String(lk.rueckrufUm) : null,
      } : null,
      firmaId: karte?.firmaId ?? null,
      cockpitLink: cockpitLink({ firmaId: karte?.firmaId ?? null, personId }),
    };
  });
}

type Erg<T> = ({ ok: true } & T) | { ok: false; status: number; error: string; feld?: string };

/**
 * Ein Kontakt-Ergebnis an einem offenen Angebot. Erst die Cockpit-Karte (falls zuordenbar) über ihren eigenen Weg —
 * scheitert der (z. B. Pflicht-Notiz von 40 Zeichen bei einem Business-Lead), wird GAR NICHTS gespeichert und die
 * Seite zeigt den Satz am Feld. Dann der Eintrag im Verlauf des Angebots (intern, art „kontakt“).
 */
export async function angebotKontaktSpeichern(
  id: number,
  ein: { ergebnis?: unknown; notiz?: unknown; tag?: unknown; zeit?: unknown },
  agent: { id: number; name: string },
): Promise<Erg<{ meldung: string; karte: boolean }>> {
  const e = kontaktErgebnisLesen(ein.ergebnis);
  if (!e) return { ok: false, status: 400, error: "Bitte ein Ergebnis wählen." };
  if (!Number.isInteger(id) || id <= 0) return { ok: false, status: 404, error: "Dieses Angebot gibt es nicht." };
  const notiz = String(ein.notiz ?? "").replace(/\s+/g, " ").trim().slice(0, 1000);
  if (e === "sonstiges" && notiz.length < 3) return { ok: false, status: 400, error: "Bei „Sonstiges“ bitte kurz schreiben, was war.", feld: "notiz" };
  let rueckruf: { tag: string; zeit: string | null } | null = null;
  if (e === "rueckruf") {
    const { rueckrufLesen } = await import("../../shared/fiaon-lead-takt");
    const rr = rueckrufLesen(ein.tag, ein.zeit, berlinToday());
    if (rr.fehler) return { ok: false, status: 400, error: rr.fehler, feld: "rueckruf" };
    if (!rr.tag) return { ok: false, status: 400, error: "Bitte den Tag für den Rückruf wählen.", feld: "rueckruf" };
    rueckruf = { tag: rr.tag, zeit: rr.zeit };
  }

  const [a] = await angeboteLesen(id);
  if (!a) return { ok: false, status: 404, error: "Dieses Angebot ist nicht mehr offen." };
  const k = kontaktAus(a);
  const personId = a.person_id != null ? Number(a.person_id) : null;
  const t9 = telefonSchluessel(k.telefon);
  const karte = karteZuordnen({ personId, email: k.email, telefon: k.telefon },
    await kartenKandidaten(personId ? [personId] : [], k.email ? [k.email] : [], t9 ? [t9] : []));

  if (karte) {
    const { firmaAnrufSpeichern, firmaNotizSpeichern } = await import("../routes/fiaon-firmen");
    const weg = cockpitErgebnisAus(e);
    const erg = weg.weg === "anruf"
      ? await firmaAnrufSpeichern(karte.firmaId, {
        ergebnis: weg.ergebnis, notiz: notiz || null,
        ...(weg.mitRueckruf && rueckruf ? { wiedervorlage: rueckruf.tag, rueckrufZeit: rueckruf.zeit ?? "" } : {}),
      }, agent)
      : await firmaNotizSpeichern(karte.firmaId, `Zum Angebot: ${notiz}`, agent);
    if (!erg.ok) return { ok: false, status: erg.status, error: erg.error, ...(erg.feld ? { feld: erg.feld } : {}) };
  }

  const rueckrufUm = rueckruf ? `${rueckruf.tag}${rueckruf.zeit ? ` ${rueckruf.zeit}` : ""}` : null;
  const eintrag = {
    am: new Date().toISOString(), wer: agent.name, was: `Kontakt: ${KONTAKT_TEXT[e]}${rueckrufUm ? ` (${rueckrufUm})` : ""}`,
    art: "kontakt", ergebnis: e, agentId: agent.id,
    ...(notiz ? { notiz } : {}), ...(rueckrufUm ? { rueckrufUm } : {}), ...(karte ? { firmaId: karte.firmaId } : {}),
  };
  // Mit RETURNING statt verlaufAngebot: Jene schluckt Fehler — hier soll die Seite wissen, ob es gespeichert ist.
  const [z] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET verlauf = COALESCE(verlauf, '[]'::jsonb) || ${sqlPool.json([eintrag] as any)}, updated_at = NOW()
     WHERE id = ${id} AND status = 'offen'
     RETURNING id`) as any[];
  if (!z) return { ok: false, status: 409, error: "Das Angebot hat sich eben geändert — bitte neu laden." };
  return {
    ok: true, karte: !!karte,
    meldung: karte ? `Gespeichert: ${KONTAKT_TEXT[e]} — am Angebot und an der Cockpit-Karte.` : `Gespeichert: ${KONTAKT_TEXT[e]} — am Angebot.`,
  };
}
