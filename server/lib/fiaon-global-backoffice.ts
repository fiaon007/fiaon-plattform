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
  BACKOFFICE_SETTING, BACKOFFICE_STATIONEN, angebotArt, angebotKontakt, angeboteSortieren, backofficeIdsLesen, backofficeNachhalten, backofficeOffen,
  cockpitLink, cockpitWegFuerKarte, karteZuordnen, kontaktErgebnisLesen, kontaktWas, ohneNieAlsNaechstes, rueckrufLage, telefonSchluessel, wartetAufMich,
  KONTAKT_TEXT, type BackofficeStand, type KontaktErgebnis,
} from "../../shared/fiaon-global-backoffice";
import { GLOBAL_FAHRPLAN, globalSchrittTitel } from "../../shared/fiaon-global-mandat";
import { naechsteStation, zaehlendeStationen } from "../../shared/fiaon-global-als-naechstes";
import { gruendungFaellig, gruendungLink, GRUENDUNG_STATION } from "../../shared/fiaon-global-gruendung-auftrag";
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
  /** nachhalten = „offen“, obwohl die übliche Zeit (Eintragung 14 Tage, EIN 13 Wochen) vorbei ist. */
  offenBeiUns: { k: string; titel: string; nachhalten: boolean }[];
  naechsterSchritt: { text: string; bis?: string } | null;
  naechsteFrist: { titel: string; faelligAm: string } | null;
  meineAufgaben: { id: number; titel: string; faelligAm: string | null; link: string | null }[];
  /** Steht eine Bestellung beim Gründungspartner an? Dieselbe Regel wie der Wächter (gruendungFaellig). */
  gruendungOffen: boolean;
  /** E-506: bestehende Gesellschaft wird übernommen — nichts gründen. */
  uebernahme: boolean;
  /** Bezahlt, aber der Start wartet bis zu diesem Tag (Widerrufsfrist, Wunsch-Starttag) — bis dahin nichts bestellen. */
  startAb: string | null;
  wartetAufMich: boolean;
  aktenLink: string;
  gruendungLink: string;
}

/**
 * Alle LAUFENDEN Global-Aufträge (bezahlt oder gestartet, ohne Test). Dazu in je EINER Abfrage: der Stand der
 * Stationen und die offenen Aufgaben dieser Person zu diesen Akten. Reihenfolge: „wartet auf mich“ zuerst, dann
 * der am längsten bezahlte.
 * E-554 Nachbesserung: Übernahmen (nichts zu gründen) und Aufträge, deren Start noch wartet (Widerrufsfrist), bekommen
 * keinen Knopf „Gründung bestellen“ — dieselbe Regel wie der Gründungs-Wächter (gruendungFaellig).
 */
export async function backofficeListe(agentId: number): Promise<BackofficeZeile[]> {
  const alle = await globalBereichListe({ agentId, alle: true });
  const laufend = alle.filter((z) => z.status === "bezahlt" || z.status === "gestartet");
  if (!laufend.length) return [];
  const refs = laufend.map((z) => String(z.ref));
  const { ensureGlobalMandat } = await import("./fiaon-global-mandat");
  await ensureGlobalMandat().catch(() => {});
  const [extra, angebotPar, stand, aufgaben] = await Promise.all([
    // Fehlt diese Abfrage, fiele der Test-Filter weg — dann lieber gar keine Liste (der Fehler geht an die Route).
    sqlPool`SELECT ref, status, ist_test_am, ansprechpartner, firma, bestaetigungen, unterschrieben_am FROM fiaon_global_auftraege WHERE ref = ANY(${refs})` as unknown as Promise<any[]>,
    // E-506: Übernahme — am Angebot (parameter.bestand, wie der Gründungs-Wächter). Darf scheitern (dann gilt der Merker kapitalBestand).
    sqlPool`
      SELECT g.ref, a.parameter FROM fiaon_global_auftraege g
        JOIN fiaon_global_angebote a ON a.id = g.angebot_id OR a.auftrag_ref = g.ref
       WHERE g.ref = ANY(${refs})`.catch(() => []) as Promise<any[]>,
    sqlPool`
      SELECT ref, COALESCE(json_agg(json_build_object('k', schluessel, 's', status, 'd', datum)), '[]'::json) AS stand
        FROM fiaon_global_schritte WHERE ref = ANY(${refs}) GROUP BY ref`.catch(() => []) as Promise<any[]>,
    sqlPool`
      SELECT id, ref, titel, faellig_am, link FROM fiaon_betreiber_todos
       WHERE ref = ANY(${refs}) AND zustaendig_art = 'agent' AND zustaendig_agent_id = ${agentId} AND status <> 'erledigt'
       ORDER BY faellig_am ASC NULLS LAST, id ASC`.catch(() => []) as Promise<any[]>,
  ]);
  const extraJe = new Map(extra.map((x) => [String(x.ref), x]));
  const bestandRefs = new Set(angebotPar.filter((x) => !!alsObjekt(x.parameter).bestand).map((x) => String(x.ref)));
  const standJe = new Map(stand.map((x) => [String(x.ref), alsListe(x.stand).map((s: any): BackofficeStand => ({ k: String(s?.k ?? ""), s: String(s?.s ?? "offen"), d: isoTag(s?.d) }))]));
  const heute = berlinToday();
  const { globalStartWartet } = await import("./fiaon-global-auftrag");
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
    // Wie das Kundenportal: die ITIN (nur mit US-Steuergrund) ist nie „als Nächstes“, solange sie nur offen steht.
    const naechste = naechsteStation(ohneNieAlsNaechstes(voll));
    const meine = aufgabenJe.get(ref) ?? [];
    const bestand = bestandRefs.has(ref) || alsObjekt(x?.bestaetigungen).kapitalBestand === true;
    const warten = String(x?.status ?? z.status) === "bezahlt" ? (() => { try { return globalStartWartet(x, new Date()); } catch { return null; } })() : null;
    const startAb = warten?.startAb ?? null;
    const offen = startAb ? [] : backofficeOffen(st, { heute, bestand });
    const nachhalten = new Set(backofficeNachhalten(offen, st));
    const schritt = z.naechsterSchritt as { text: string; bis?: string } | undefined;
    const frist = z.naechsteFrist as { titel: string; faelligAm: string } | undefined;
    zeilen.push({
      ref,
      firma: String(z.firma || "—"),
      kunde: [ap.vorname, ap.nachname].map((t) => String(t ?? "").trim()).filter(Boolean).join(" ") || String(ap.name ?? "").trim() || "—",
      bezahltAm: typeof z.bezahltAm === "string" ? z.bezahltAm : null,
      stationen: zaehlendeStationen(voll).map((s) => ({ k: s.schluessel, s: s.status, titel: globalSchrittTitel(s.schluessel, "de"), backoffice: bo.has(s.schluessel) })),
      naechsteStation: naechste ? { k: naechste.schluessel, s: naechste.status, titel: globalSchrittTitel(naechste.schluessel, "de") } : null,
      offenBeiUns: offen.map((k) => ({ k, titel: globalSchrittTitel(k, "de"), nachhalten: nachhalten.has(k) })),
      naechsterSchritt: schritt?.text ? { text: schritt.text, ...(schritt.bis ? { bis: schritt.bis } : {}) } : null,
      naechsteFrist: frist?.titel ? { titel: frist.titel, faelligAm: frist.faelligAm } : null,
      meineAufgaben: meine,
      // Zusätzlich wie bisher nur bei „offen“/„in Arbeit“: „beantragt“ heißt eingereicht — dann nie ein zweites Mal bestellen.
      gruendungOffen: ["offen", "in_arbeit"].includes(je.get(GRUENDUNG_STATION) ?? "offen") && gruendungFaellig({
        status: String(x?.status ?? z.status), bezahltAm: typeof z.bezahltAm === "string" ? z.bezahltAm : "ja", storniertAm: null, abgeschlossenAm: null,
        istTest: false, bestand, stationStatus: je.get(GRUENDUNG_STATION) ?? null, startWartet: !!startAb,
      }),
      uebernahme: bestand,
      startAb,
      wartetAufMich: wartetAufMich({ meineAufgaben: meine.length, stand: st, heute, bestand, startWartet: !!startAb }),
      aktenLink: globalOfficeAuftragPfad(ref),
      gruendungLink: gruendungLink(ref),
    });
  }
  return zeilen.sort((a, b) => Number(b.wartetAufMich) - Number(a.wartetAufMich) || String(a.bezahltAm ?? "9").localeCompare(String(b.bezahltAm ?? "9")));
}

// ── (B) OFFENE ANGEBOTE ──────────────────────────────────────────────────────
interface KartenKandidat { id: number; personId: number | null; email: string | null; telefon: string | null; updatedAt: string | null; status: string | null }

/** Alle Karten, die zu einer der Personen, Mails oder Telefonnummern passen könnten — EINE Abfrage. */
async function kartenKandidaten(personIds: number[], mails: string[], tel9: string[]): Promise<KartenKandidat[]> {
  if (!personIds.length && !mails.length && !tel9.length) return [];
  const rows = (await sqlPool`
    SELECT id, person_id, email, telefon, updated_at, status FROM fiaon_firmen_leads
     WHERE person_id = ANY(${personIds.length ? personIds : [0]}::int[])
        OR LOWER(COALESCE(email, '')) = ANY(${mails.length ? mails : ["-"]})
        OR RIGHT(REGEXP_REPLACE(COALESCE(telefon, ''), '\\D', '', 'g'), 9) = ANY(${tel9.length ? tel9 : ["-"]})
     ORDER BY updated_at DESC
     LIMIT 2000`.catch(() => [])) as any[];
  return rows.map((r) => ({ id: Number(r.id), personId: r.person_id != null ? Number(r.person_id) : null, email: r.email ? String(r.email) : null, telefon: r.telefon ? String(r.telefon) : null, updatedAt: iso(r.updated_at), status: r.status != null ? String(r.status) : null }));
}

/**
 * Die Grundabfrage: offen, ohne Akte, ohne Kooperation. `nurId` = genau dieses Angebot (der Schreibweg — dort nur „offen“).
 * E-579 (17.12.2026): Die LISTE nimmt zusätzlich „eingereicht“ mit (der Kunde hat unterschrieben, Justin entscheidet binnen sieben
 * Tagen, E-540) — vorher fiel ein unterschriebenes Angebot aus der Liste, und im Office sah es aus, als wäre es verschwunden.
 * Ein Ergebnis eintragen geht dort nicht (der Schreibweg bleibt bei „offen“) — die Seite zeigt stattdessen „Justin entscheidet“.
 */
async function angeboteLesen(nurId: number | null): Promise<any[]> {
  const { ensureAngebotTabellen } = await import("./fiaon-global-angebot");
  await ensureAngebotTabellen();
  const stati = nurId == null ? ["offen", "eingereicht"] : ["offen"];
  return (await sqlPool`
    SELECT a.id, a.angebot_ref, a.fassung, a.status, a.kunde, a.gueltig_bis, a.person_id, a.schalter, a.created_at,
           p.primary_phone, p.primary_email,
           (SELECT e FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.verlauf) = 'array' THEN a.verlauf ELSE '[]'::jsonb END) e
             WHERE e->>'art' = 'kontakt' ORDER BY e->>'am' DESC LIMIT 1) AS letzter_kontakt
      FROM fiaon_global_angebote a
      LEFT JOIN fiaon_persons p ON p.id = a.person_id
     WHERE a.status = ANY(${stati}) AND a.auftrag_ref IS NULL AND a.fassung NOT LIKE 'IA-KOOP%'
       AND NOT EXISTS (SELECT 1 FROM fiaon_global_auftraege g WHERE g.angebot_id = a.id)
       AND (${nurId}::int IS NULL OR a.id = ${nurId}::int)
     ORDER BY a.gueltig_bis DESC NULLS LAST, a.created_at DESC
     LIMIT 300`) as any[]; // die 300 jüngsten — die Reihenfolge der Seite macht angeboteSortieren()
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
  /** E-579: eingereicht (Justin entscheidet) · offen · beendet (abgelaufen) — die Reiter der Seite. */
  gruppe: "eingereicht" | "offen" | "beendet";
  /** E-579: bis wann Justin entscheidet (JJJJ-MM-TT) — nur bei „eingereicht“. */
  frist: string | null;
  /** E-579: vom Kunden unterschrieben (Status „eingereicht“, E-540) — dann gibt es keinen Ergebnis-Knopf. */
  unterschrieben: boolean;
  letztesErgebnis: { am: string; ergebnis: KontaktErgebnis | null; text: string; wer: string; notiz: string | null; rueckrufUm: string | null } | null;
  /** Der zuletzt vereinbarte Rückruf ist heute oder schon vorbei — die Zeile steht dann oben. */
  rueckruf: "heute" | "ueberfaellig" | null;
  firmaId: number | null; cockpitLink: string | null;
  /** E-580: „Nicht mehr kontaktieren“ — die Zeile der Sperre (Grund, seit, von), sonst null. Gesperrte stehen unten. */
  kontaktSperre: string | null;
  /** E-672: wie weit der Kunde in seiner Prüfung ist — derselbe Schritt wie auf seiner Seite und in seiner Mail; null bei anderen Angeboten. */
  fortschritt: import("../../shared/fiaon-pruef-stand").PruefFortschritt | null;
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
  const [{ angebotGruppe }, { kapitalCAnfrageAus, kapitalCAnfrageWartet }] = await Promise.all([
    import("../../shared/fiaon-angebotsliste"), import("../../shared/fiaon-global-angebot-kapital-c-anfrage"),
  ]);
  // E-580: alle aktiven Kontakt-Sperren einmal lesen und rein zuordnen (sperreTrifft) — eine Abfrage statt einer je Zeile.
  const { kontaktSperrenListe } = await import("./fiaon-kontakt-sperre");
  const { sperreTrifft } = await import("../../shared/fiaon-kontakt-sperre");
  const sperren = await kontaktSperrenListe().then((l) => l.aktiv).catch((e) => { console.error("[BACKOFFICE] Kontakt-Sperren:", String(e).slice(0, 160)); return []; });
  const staende = await (await import("./fiaon-pruef-stand")).fortschrittFuer(rows.map((a) => Number(a.id)));
  const sortiert = angeboteSortieren(rows.map((a, i): AngebotOffenZeile => {
    const k = kontakte[i];
    const personId = a.person_id != null ? Number(a.person_id) : null;
    const karte = karteZuordnen({ personId, email: k.email, telefon: k.telefon }, karten);
    const lk = alsObjekt(a.letzter_kontakt);
    const rueckrufUm = lk.am && lk.ergebnis === "rueckruf" && lk.rueckrufUm ? String(lk.rueckrufUm) : null;
    // E-579: die Gruppe der Liste (eingereicht · offen · beendet = abgelaufen) und bis wann Justin entscheidet.
    const status = angebotStatusAus({ status: a.status, gueltig_bis: a.gueltig_bis, schalter: a.schalter }, heute);
    const sch = alsObjekt(a.schalter);
    const zurPruefung = String(a.status) === "offen" && kapitalCAnfrageWartet(sch);
    const gruppe = angebotGruppe({ status, zurPruefung });
    const frist = gruppe !== "eingereicht" ? null
      : String(a.status) === "eingereicht" ? isoTag(alsObjekt(sch.pruefung).bindungBis) : (kapitalCAnfrageAus(sch)?.faelligAm ?? null);
    return {
      id: Number(a.id), angebotRef: String(a.angebot_ref), art: angebotArt(a.fassung),
      kunde: k.name, firma: k.firma, email: k.email, telefon: k.telefon,
      gueltigBis: isoTag(a.gueltig_bis),
      abgelaufen: status === "abgelaufen",
      gruppe: gruppe === "eingereicht" ? "eingereicht" : status === "abgelaufen" ? "beendet" : "offen",
      frist,
      // E-540: ein unterschriebener Auftrag — Ergebnis eintragen geht nicht mehr (Justin nimmt an oder lehnt ab).
      unterschrieben: String(a.status) === "eingereicht",
      letztesErgebnis: lk.am ? {
        am: String(lk.am), ergebnis: kontaktErgebnisLesen(lk.ergebnis), text: String(lk.was ?? ""), wer: String(lk.wer ?? ""),
        notiz: lk.notiz ? String(lk.notiz) : null, rueckrufUm: lk.rueckrufUm ? String(lk.rueckrufUm) : null,
      } : null,
      rueckruf: rueckrufLage(rueckrufUm, heute),
      firmaId: karte?.firmaId ?? null,
      cockpitLink: cockpitLink({ firmaId: karte?.firmaId ?? null }),
      kontaktSperre: sperren.find((s) => sperreTrifft(s, { personIds: [personId], firmaId: karte?.firmaId ?? null, email: k.email, telefon: k.telefon }))?.satz ?? null,
      fortschritt: staende.get(Number(a.id)) ?? null,
    };
  }));
  // Gesperrte ans Ende — sie sind keine Anrufe mehr, das Angebot bleibt aber sichtbar (Justin schließt es selbst).
  return [...sortiert.filter((z) => !z.kontaktSperre), ...sortiert.filter((z) => !!z.kontaktSperre)];
}

type Erg<T> = ({ ok: true } & T) | { ok: false; status: number; error: string; feld?: string };

/**
 * Ein Kontakt-Ergebnis an einem offenen Angebot.
 * E-554 Nachbesserung 2 (Sicherheitsprüfung): ERST der Eintrag im Verlauf des Angebots (intern, art „kontakt“, mit Erfolgsprüfung),
 * DANN die Cockpit-Karte. Vorher kam die Karte zuerst — scheiterte danach das Angebot (z. B. eben angenommen, 409), stand der Anruf
 * schon an der Karte, und der zweite Klick schrieb ihn noch einmal. Scheitert jetzt die Karte (z. B. Pflicht-Notiz von 40 Zeichen
 * bei einem Business-Lead), wird der Eintrag am Angebot wieder herausgenommen — es bleibt also weiter GAR NICHTS gespeichert, und
 * die Seite zeigt den Satz am Feld. Doppel (gleiche Person, gleiches Ergebnis binnen 60 Sekunden — Doppelklick, zweiter Tab)
 * werden abgefangen: am Angebot im UPDATE selbst, an der Karte über ihr Protokoll.
 * Karten, die schon weiter sind (Termin, Antrag, Kunde — KARTE_NUR_NOTIZ), bekommen nur eine Notiz; ein Rückruf wird dann eine Aufgabe.
 * E-611 (21.12.2026): `opts` reicht die Optionen von Justins Anrufseite an firmaAnrufSpeichern weiter (keine WhatsApp, der Rückruf
 * gehört ihm, keine Pflicht-Notiz). Ohne `opts` — so ruft die Seite „Offene Angebote“ — bleibt alles, wie es war.
 */
export async function angebotKontaktSpeichern(
  id: number,
  ein: { ergebnis?: unknown; notiz?: unknown; tag?: unknown; zeit?: unknown },
  agent: { id: number; name: string },
  opts?: import("../routes/fiaon-firmen").FirmaAnrufOptionen,
): Promise<Erg<{ meldung: string; karte: boolean; doppelt?: boolean; anKarte?: { fremderRueckruf?: { tag: string; bleibt: boolean }; stand?: { geschlossen?: number[] } | null } }>> {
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
  const kandidaten = await kartenKandidaten(personId ? [personId] : [], k.email ? [k.email] : [], t9 ? [t9] : []);
  const karte = karteZuordnen({ personId, email: k.email, telefon: k.telefon }, kandidaten);
  const kartenStatus = karte ? (kandidaten.find((x) => x.id === karte.firmaId)?.status ?? null) : null;
  const weg = karte ? cockpitWegFuerKarte(e, kartenStatus) : null;
  // An einer Karte, die schon weiter ist (Termin, Antrag, Kunde), landet ein Rückruf nicht als Wiedervorlage — dann wie ohne Karte als Aufgabe.
  const rueckrufAnKarte = !!karte && weg?.weg === "anruf" && weg.mitRueckruf;

  const { rueckrufSatz } = await import("../../shared/fiaon-lead-takt");
  const rueckrufText = rueckruf ? rueckrufSatz(rueckruf.tag, rueckruf.zeit) || null : null;

  // ── 1. Der Eintrag am Angebot (mit Kennung `kid`, damit er bei einem Fehler an der Karte wieder herausgenommen werden kann).
  const rueckrufUm = rueckruf ? `${rueckruf.tag}${rueckruf.zeit ? ` ${rueckruf.zeit}` : ""}` : null;
  const kid = `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  const eintrag = {
    // E-554 Nachbesserung: „was“ trägt Notiz und Rückruf in Worten — die Chefbüro-Sichten zeigen nur „was“.
    am: new Date().toISOString(), wer: agent.name, was: kontaktWas(e, notiz, rueckrufText),
    art: "kontakt", ergebnis: e, agentId: agent.id, kid,
    ...(notiz ? { notiz } : {}), ...(rueckrufUm ? { rueckrufUm } : {}), ...(karte ? { firmaId: karte.firmaId } : {}),
  };
  // Mit RETURNING statt verlaufAngebot: Jene schluckt Fehler — hier soll die Seite wissen, ob es gespeichert ist.
  // E-554 Nachbesserung: updated_at bleibt UNBERÜHRT. Diese Spalte ist die optimistische Sperre für alles, was der Kunde
  // abschickt (Annahme, Kapital-Anfrage, Berichtigung: WHERE updated_at::text = gelesener Wert). Ein interner Vermerk ist
  // keine Änderung am Vertragsinhalt — sonst bekäme ein Kunde, der gerade am Telefon unterschreibt, „Bitte neu laden“.
  // Nachbesserung 2: Doppel-Sperre im selben UPDATE — gleiche Person, gleiches Ergebnis, binnen 60 Sekunden → kein zweiter Eintrag.
  const [z] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET verlauf = COALESCE(verlauf, '[]'::jsonb) || ${sqlPool.json([eintrag] as any)}
     WHERE id = ${id} AND status = 'offen'
       AND NOT EXISTS (
         SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(verlauf) = 'array' THEN verlauf ELSE '[]'::jsonb END) x
          WHERE x->>'art' = 'kontakt' AND x->>'agentId' = ${String(agent.id)} AND x->>'ergebnis' = ${e}
            AND CASE WHEN (x->>'am') ~ '^\\d{4}-\\d{2}-\\d{2}T' THEN (x->>'am')::timestamptz END > NOW() - INTERVAL '60 seconds')
     RETURNING id`) as any[];
  if (!z) {
    const [noch] = (await sqlPool`SELECT status FROM fiaon_global_angebote WHERE id = ${id}`) as any[];
    if (noch && String(noch.status) === "offen") {
      return { ok: true, karte: !!karte, doppelt: true, meldung: `Schon gespeichert: ${KONTAKT_TEXT[e]} — eben erst eingetragen, nichts doppelt.` };
    }
    return { ok: false, status: 409, error: "Das Angebot hat sich eben geändert — bitte neu laden." };
  }

  // ── 2. Die Cockpit-Karte (falls zuordenbar) über ihren eigenen Weg. Scheitert sie, kommt der Eintrag am Angebot wieder heraus.
  const eintragZurueck = () => sqlPool`
    UPDATE fiaon_global_angebote
       SET verlauf = COALESCE((SELECT jsonb_agg(x ORDER BY o) FROM jsonb_array_elements(verlauf) WITH ORDINALITY AS t(x, o)
                                WHERE x->>'kid' IS DISTINCT FROM ${kid}), '[]'::jsonb)
     WHERE id = ${id} AND jsonb_typeof(verlauf) = 'array'`.catch((err) => console.error("[BACKOFFICE] Eintrag zurücknehmen:", String(err).slice(0, 160)));
  // E-580 Punkt 3: der Satz, wenn Mara nach „nicht erreicht“ auf WhatsApp geschrieben hat (über die Karte oder direkt, unten).
  let waSatz = "";
  // E-611: was an der Karte geschah (ersetzter Rückruf eines Kollegen, geschlossene Aufträge) — nur für Justins Anrufseite, die danach fragt.
  let anKarte: { fremderRueckruf?: { tag: string; bleibt: boolean }; stand?: { geschlossen?: number[] } | null } | undefined;
  const WA_SATZ = " Mara hat ihm einmal auf WhatsApp geschrieben (mit seinem Link für eine neue Zeit).";
  if (karte && weg) {
    // Doppel an der Karte (z. B. dieselbe Person hat zwei offene Angebote derselben Karte): gleiche Person, gleiches Ergebnis, 60 s.
    const [schon] = (await (weg.weg === "anruf"
      ? sqlPool`
        SELECT 1 AS da FROM fiaon_firmen_log
         WHERE firma_id = ${karte.firmaId} AND agent_id = ${agent.id} AND art = 'anruf' AND ergebnis = ${weg.ergebnis}
           AND created_at > NOW() - INTERVAL '60 seconds' LIMIT 1`
      : sqlPool`
        SELECT 1 AS da FROM fiaon_firmen_log
         WHERE firma_id = ${karte.firmaId} AND agent_id = ${agent.id} AND art = 'notiz' AND notiz LIKE 'Zum Angebot:%'
           AND created_at > NOW() - INTERVAL '60 seconds' LIMIT 1`).catch(() => [])) as any[];
    if (!schon) {
      try {
        const { firmaAnrufSpeichern, firmaNotizSpeichern } = await import("../routes/fiaon-firmen");
        const erg = weg.weg === "anruf"
          ? await firmaAnrufSpeichern(karte.firmaId, {
            ergebnis: weg.ergebnis, notiz: notiz || null,
            ...(weg.mitRueckruf && rueckruf ? { wiedervorlage: rueckruf.tag, rueckrufZeit: rueckruf.zeit ?? "" } : {}),
          }, agent, opts)
          : await firmaNotizSpeichern(karte.firmaId, e === "sonstiges" ? `Zum Angebot: ${notiz}` : `Zum Angebot: ${kontaktWas(e, notiz, rueckrufText)}`, agent);
        if (!erg.ok) {
          await eintragZurueck();
          return { ok: false, status: erg.status, error: erg.error, ...(erg.feld ? { feld: erg.feld } : {}) };
        }
        if (opts) anKarte = { fremderRueckruf: (erg as any).fremderRueckruf, stand: (erg as any).stand ?? null };
        if ((erg as { waNichtErreicht?: { gesendet?: boolean } | null }).waNichtErreicht?.gesendet) waSatz = WA_SATZ;
      } catch (err) {
        await eintragZurueck();
        throw err;
      }
    }
  }

  // E-580 Punkt 3: „Nicht erreicht“ an einem Angebot OHNE Anruf an der Karte (keine Karte oder die Karte bekam nur eine Notiz) →
  // derselbe Weg wie im Raum Firmen (dort läuft er über firmaAnrufSpeichern). Wirft nie, höchstens 8 Sekunden.
  if (e === "nicht_erreicht" && !(karte && weg?.weg === "anruf")) {
    const wa = opts?.ohneWhatsApp ? null : await import("./fiaon-mara-business")
      .then((m) => m.waNachAnrufNichtErreichtKurz({ telefon: k.telefon, personId, firmaId: karte?.firmaId ?? null, anlass: "angebot", wer: agent.name }))
      .catch(() => null);
    if (wa?.gesendet) waSatz = WA_SATZ;
  }

  // E-554 Nachbesserung: Ein Rückruf OHNE Cockpit-Karte geht sonst verloren (keine Karte = keine Wiedervorlage). Dann eine
  // Aufgabe für die Person, die ihn vereinbart hat — fällig am Rückruf-Tag, ein Schlüssel je Angebot und Tag (kein Doppel).
  // Nachbesserung 2: ebenso an einer Karte, die nur eine Notiz bekommt (Termin, Antrag, Kunde).
  let aufgabe = false;
  if (!rueckrufAnKarte && rueckruf) {
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    // E-611: Der Rückruf des Inhabers kommt auf SEIN Brett — sein Konto ist in keiner Zuteilung, die Aufgabe landete sonst beim Team.
    const { istInhaberKonto } = await import("./fiaon-inhaber-konto");
    const inhaber = await istInhaberKonto(agent.id);
    const a2 = await auftragFuerKunden({
      personId, ref: null, faelligAm: rueckruf.tag, ...(inhaber ? { anBetreiber: true } : { agentId: agent.id, vorrang: true }),
      titel: `Rückruf zum Angebot ${String(a.angebot_ref)}: ${k.name}`.slice(0, 160),
      text: [rueckrufText, k.telefon ? `Telefon: ${k.telefon}` : "", notiz ? `Notiz: ${notiz}` : ""].filter(Boolean).join("\n"),
      schluessel: `global-angebot-rueckruf:${id}:${rueckruf.tag}`, quelle: "global", bereich: "sonstiges",
      link: "/agent/global-angebote", autorName: agent.name, anlageText: `Angelegt von ${agent.name}: Rückruf zum offenen Angebot vereinbart.`,
    }).catch((err) => { console.error("[BACKOFFICE] Rückruf-Aufgabe:", String(err).slice(0, 160)); return null; });
    aufgabe = !!a2?.id;
  }
  return {
    ok: true, karte: !!karte, ...(anKarte ? { anKarte } : {}),
    meldung: (karte && weg?.weg === "notiz" && e !== "sonstiges"
      ? `Gespeichert: ${KONTAKT_TEXT[e]} — am Angebot; an der Cockpit-Karte als Notiz (die Karte ist schon weiter).${aufgabe ? " Die Erinnerung steht unter Tasks." : ""}`
      : karte ? `Gespeichert: ${KONTAKT_TEXT[e]} — am Angebot und an der Cockpit-Karte.`
      : aufgabe ? `Gespeichert: ${KONTAKT_TEXT[e]} — am Angebot. Die Erinnerung steht unter Tasks.`
      : `Gespeichert: ${KONTAKT_TEXT[e]} — am Angebot.`) + waSatz,
  };
}
