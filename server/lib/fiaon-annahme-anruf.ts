// ═══════════════════════════════════════════════════════════════════════════
// E-680 (31.12.2026): DER ANRUF NACH DER ANNAHME — Datenbank-Teil
//
//   annahmeAnrufer()        wer ruft an? (global_zustaendig_agent_id — steht mit Namen in der Glückwunsch-Mail)
//   annahmeAnrufAnlegen()   EIN Auftrag je Annahme, sobald die Glückwunsch-Mail raus ist (Mail „Neuer Auftrag für dich“ + Fenster im Office)
//   annahmeKarten()         was die Startansicht je Zeile zeigt: Frist, Leitfaden, Portal-Stand, WhatsApp-Gruppe
//   annahmeGruppe()         „Gruppe steht“ / „Kunde möchte keine Gruppe“
//   annahmeWaechter()       alle 5 Minuten: Vergessenes nachholen, 30 Minuten vor der Frist erinnern, nach der Frist die Leitung melden,
//                           Fertiges schließen — und nach der EIN den Auftrag „Konto und Karte eröffnen“ anlegen
//
// Regeln und Sätze: shared/fiaon-annahme-anruf.ts. Alle Namen kommen aus der Datenbank (dieses Repo ist öffentlich).
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { absoluteUrl } from "../fiaon-base-url";
import { anrufTextBauen, anruflisteSchluessel } from "../../shared/fiaon-anrufliste";
import {
  ANNAHME_ACHTUNG, ANNAHME_ERINNERN_MINUTEN, ANNAHME_ERREICHT_VORNE, ANNAHME_GRUPPE_FERTIG, ANNAHME_GRUPPE_KEINE, annahmeAufgabe, annahmeFragen, annahmeFrist,
  annahmeFristText, annahmeGruppenName, annahmeGruppenText, annahmeLeitfaden, annahmeRufzeit, annahmeStand, kontoAuftragText, type AnnahmeEin, type AnnahmeKarte, type AnnahmeMensch, type VerpasstAngebot,
} from "../../shared/fiaon-annahme-anruf";
import { annahmeAnsprache, kapitalHonorarSatz, zielKurz, type AnnahmeAnrufer } from "../../shared/fiaon-kapital-annahme-mail";
import { kapitalCEur, kapitalCHeuteCents, kapitalCMitFastTrack, type KapitalCKunde, type KapitalCParameter } from "../../shared/fiaon-global-angebot-kapital-c";
import { KONTO_PFADE } from "../../shared/fiaon-global-konto";
import { globalOfficeAuftragPfad } from "../../shared/fiaon-global-wege";

/** Ab hier gilt der neue Ablauf. Ältere Annahmen bekommen keinen Glückwunsch-Anruf mehr. */
export const ANNAHME_AB = "2026-12-31T10:00:00Z";
const START = "/agent/start?block=anruf_annahme";
const ALARM = (ref: string) => `global:annahme-anruf:${ref}`;
const KONTO_SCHLUESSEL = (ref: string) => `global:konto-karte:${ref}`;

type Wer = { id: number; name: string };
interface Mensch extends Wer { vorname: string; anrede: string | null; nachname: string; email: string | null }

function objekt(roh: unknown): Record<string, any> {
  let v: unknown = roh;
  for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return {}; } }
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, any>) : {};
}
/** Die Person hinter einer Einstellung (der erste Schlüssel mit einem aktiven, nicht gesperrten Konto gewinnt). */
async function mensch(schluessel: string[]): Promise<Mensch | null> {
  const [a] = (await sqlPool`
    SELECT a.id, a.name, a.first_name, a.last_name, a.anrede, a.email FROM fiaon_settings s JOIN fiaon_agents a ON a.id::text = TRIM(s.value)
     WHERE s.key = ANY(${schluessel}) AND COALESCE(a.active, TRUE) AND a.zugang_gesperrt_am IS NULL
     ORDER BY array_position(${schluessel}::text[], s.key) LIMIT 1`.catch(() => [])) as any[];
  return a ? { id: Number(a.id), name: String(a.name), vorname: String(a.first_name ?? "") || String(a.name).split(/\s+/)[0], nachname: String(a.last_name ?? ""), anrede: a.anrede ?? null, email: a.email ?? null } : null;
}
const anruferLesen = () => mensch(["global_zustaendig_agent_id"]);
/** Wer eröffnet mit dem Kunden Konto und Karte? Eigene Einstellung, sonst die Person, die den Global-Kalender führt. */
export const kontoPerson = () => mensch(["global_konto_agent_id", "global_kalender_agent_id", "global_zustaendig_agent_id"]);
async function leitung(): Promise<Mensch | null> {
  try {
    const { gruenderAgentId } = await import("../routes/fiaon-gruender-termin");
    const [a] = (await sqlPool`SELECT id, name, first_name, last_name, anrede, email FROM fiaon_agents WHERE id = ${await gruenderAgentId()} LIMIT 1`) as any[];
    return a ? { id: Number(a.id), name: String(a.name), vorname: String(a.first_name ?? ""), nachname: String(a.last_name ?? ""), anrede: a.anrede ?? null, email: a.email ?? null } : null;
  } catch { return null; }
}
/** Für die Mail an den Kunden: „Herr Muster ruft Sie in Kürze an“. */
export async function annahmeAnrufer(): Promise<AnnahmeAnrufer | null> {
  const a = await anruferLesen();
  return a ? { name: a.name, mitAnrede: a.anrede && a.nachname ? `${a.anrede} ${a.nachname}` : a.name } : null;
}

// ── 1. Lesen ─────────────────────────────────────────────────────────────────
interface Zeile {
  ref: string; auftrag_mail_am: Date | null; bezahlt_am: Date | null; storniert_am: Date | null; person_id: number | null; ansprechpartner: unknown; gesellschaft: unknown;
  angebot_ref: string; kunde: unknown; parameter: unknown; schalter: unknown; paid_at: Date | null; payment_status: string | null; cancelled_at: Date | null;
  mail_stand: string | null; konto_status: string | null; konto_login: Date | null; pass_da: boolean;
}
async function zeilenLesen(refs: string[]): Promise<Map<string, Zeile>> {
  if (!refs.length) return new Map();
  const z = (await sqlPool`
    SELECT g.ref, g.auftrag_mail_am, g.bezahlt_am, g.storniert_am, COALESCE(b.person_id, a.person_id, g.person_id) AS person_id, g.ansprechpartner, g.gesellschaft,
           a.angebot_ref, a.kunde, a.parameter, a.schalter, b.paid_at, b.payment_status, b.cancelled_at,
           (SELECT m.zustellung FROM fiaon_mail_log m WHERE m.event = 'global_kapital_c_vertrag' AND m.status = 'versandt' AND strpos(m.payload::text, a.angebot_ref) > 0 ORDER BY m.created_at DESC LIMIT 1) AS mail_stand,
           (SELECT k.status FROM fiaon_global_konto_refs r JOIN fiaon_global_konten k ON k.id = r.konto_id WHERE r.ref = g.ref AND r.entfernt_am IS NULL ORDER BY k.id DESC LIMIT 1) AS konto_status,
           (SELECT k.letzte_anmeldung_am FROM fiaon_global_konto_refs r JOIN fiaon_global_konten k ON k.id = r.konto_id WHERE r.ref = g.ref AND r.entfernt_am IS NULL ORDER BY k.id DESC LIMIT 1) AS konto_login,
           EXISTS (SELECT 1 FROM fiaon_global_dokumente d WHERE d.ref = g.ref AND d.art = 'reisepass' AND d.geloescht_am IS NULL AND d.abgelehnt_am IS NULL) AS pass_da
      FROM fiaon_global_auftraege g JOIN fiaon_global_angebote a ON a.id = g.angebot_id LEFT JOIN fiaon_applications b ON b.ref = g.ref
     WHERE g.ref = ANY(${refs})`) as unknown as Zeile[];
  return new Map(z.map((x) => [String(x.ref), x]));
}
const bezahlt = (z: Zeile): boolean => !!z.bezahlt_am || !!z.paid_at || String(z.payment_status ?? "") === "paid";
const storniert = (z: Zeile): boolean => !!z.storniert_am || !!z.cancelled_at;

function einAus(z: Zeile, wer: Mensch | null, team: AnnahmeMensch[]): AnnahmeEin {
  const k = objekt(z.kunde) as unknown as KapitalCKunde; const par = objekt(z.parameter) as unknown as KapitalCParameter; const sch = objekt(z.schalter);
  const ft = kapitalCMitFastTrack(par, typeof sch.fastTrack === "boolean" ? { fastTrack: sch.fastTrack } : null);
  return {
    kunde: annahmeAnsprache(k) || "Kunde", clientId: z.person_id != null ? Number(z.person_id) : null, angebotRef: String(z.angebot_ref),
    llc: String(objekt(sch.llc).wunsch ?? "").trim() || String(objekt(z.gesellschaft).name ?? "").trim() || "Ihre Gesellschaft", staat: String((par as any).bundesstaat ?? "").trim(),
    rechnung: kapitalCEur(kapitalCHeuteCents(par, ft)), ziel: zielKurz(par as any), honorarSatz: kapitalHonorarSatz(par as any), bestand: !!(par as any).bestand, fastTrack: ft,
    anrufer: wer?.name ?? "Ihr Team", team, portal: absoluteUrl(KONTO_PFADE.de.login),
  };
}
async function teamLesen(): Promise<{ wer: Mensch | null; team: AnnahmeMensch[] }> {
  const [wer, chef, konto] = await Promise.all([anruferLesen(), leitung(), kontoPerson()]);
  const alle = [wer && { id: wer.id, name: wer.name, aufgabe: "Ihr Start und Ihre Rechnung" }, konto && { id: konto.id, name: konto.name, aufgabe: "Ihr US-Konto und Ihre Karten" }, chef && { id: chef.id, name: chef.name, aufgabe: "Geschäftsleitung" }]
    .filter(Boolean) as (AnnahmeMensch & { id: number })[];
  return { wer, team: alle.filter((m, i) => alle.findIndex((x) => x.id === m.id) === i).map(({ name, aufgabe }) => ({ name, aufgabe })) };
}

export interface AnnahmeZeile { ref: string; name: string; telefon: string | null; email: string; personId: number | null; frist: Date; fertig: boolean; karte: AnnahmeKarte }
/** Je Auftrags-Ref alles, was die Zeile braucht. `beitraege` = der Verlauf der Aufgabe (Texte). */
export async function annahmeKarten(eintraege: { ref: string; beitraege: string[] }[], jetzt = new Date(), mitVerpasst = false): Promise<Map<string, AnnahmeZeile>> {
  const aus = new Map<string, AnnahmeZeile>();
  if (!eintraege.length) return aus;
  const [zeilen, t] = await Promise.all([zeilenLesen(eintraege.map((e) => e.ref)), teamLesen()]);
  // E-688: Was der Knopf bei „Nicht erreicht“ schicken würde (nur wenn der Aufrufer es braucht: die Startseite, nicht der Wächter).
  const V = mitVerpasst ? await import("./fiaon-annahme-verpasst") : null; const laufend = Array.from(zeilen.values()).filter((z) => z.auftrag_mail_am && !storniert(z));
  const melden = (was: string) => (e: unknown) => { console.error(`[ANNAHME-ANRUF] ${was}:`, String(e).slice(0, 200)); return new Map<string, any>(); };
  const [verpasst, antworten] = V ? await Promise.all([
    V.verpasstAngebote(laufend.filter((z) => !bezahlt(z)).map((z) => ({ ref: String(z.ref), ein: einAus(z, t.wer, t.team), kunde: objekt(z.kunde), personId: z.person_id })), jetzt).catch(melden("Nicht erreicht")) as Promise<Map<string, VerpasstAngebot>>,
    V.kundenAntworten(laufend.map((z) => ({ ref: String(z.ref), kunde: objekt(z.kunde), seit: new Date(z.auftrag_mail_am!) }))).catch(melden("Antworten")) as Promise<Map<string, string>>,
  ]) : [new Map<string, VerpasstAngebot>(), new Map<string, string>()];
  for (const { ref, beitraege } of eintraege) {
    const z = zeilen.get(ref);
    if (!z || !z.auftrag_mail_am || storniert(z)) continue;
    const e = einAus(z, t.wer, t.team); const k = objekt(z.kunde); const frist = annahmeFrist(new Date(z.auftrag_mail_am)); const zahl = bezahlt(z);
    const erreicht = beitraege.some((x) => x.startsWith(ANNAHME_ERREICHT_VORNE)); const versucht = beitraege.some((x) => x.startsWith("Anruf: "));
    const gruppe = beitraege.includes(ANNAHME_GRUPPE_FERTIG) ? "Die Gruppe ist erstellt." : beitraege.includes(ANNAHME_GRUPPE_KEINE) ? "Der Kunde möchte keine Gruppe." : null;
    const weg = ["gebounct", "blockiert", "spam", "fehler"].includes(String(z.mail_stand ?? ""));
    aus.set(ref, {
      ref, name: `${k.vorname ?? ""} ${k.nachname ?? ""}`.trim() || e.kunde, telefon: k.telefon ? String(k.telefon) : null, email: String(k.email ?? "").trim().toLowerCase(), personId: e.clientId, frist,
      fertig: erreicht && !!gruppe && zahl,
      karte: {
        frist: frist.toISOString(), fristText: annahmeFristText(frist, jetzt), versucht, bezahlt: zahl,
        stand: annahmeStand({ rechnung: e.rechnung, bezahlt: zahl, passDa: !!z.pass_da, mailWeg: weg }),
        leitfaden: annahmeLeitfaden(e), fragen: annahmeFragen(e),
        gruppe: { name: annahmeGruppenName(e), text: annahmeGruppenText(e), mitglieder: [...t.team.map((x) => x.name), `${k.vorname ?? ""} ${k.nachname ?? ""}`.trim() || e.kunde], erledigt: gruppe },
        akte: globalOfficeAuftragPfad(ref), erreicht,
        verpasst: erreicht || zahl ? null : verpasst.get(ref) ?? null, antwort: antworten.get(ref) ?? null,
      },
    });
  }
  return aus;
}

/** E-688: dieselben Angaben für EINEN Auftrag — für den Versand bei „Nicht erreicht“. null = beendet, bezahlt oder nicht vorhanden. */
export async function annahmeVerpasstLesen(ref: string): Promise<{ ref: string; ein: AnnahmeEin; kunde: Record<string, any>; personId: number | null } | null> {
  const [zeilen, t] = await Promise.all([zeilenLesen([ref]), teamLesen()]);
  const z = zeilen.get(ref);
  return !z || !z.auftrag_mail_am || storniert(z) || bezahlt(z) ? null : { ref, ein: einAus(z, t.wer, t.team), kunde: objekt(z.kunde), personId: z.person_id != null ? Number(z.person_id) : null };
}

// ── 2. Anlegen ───────────────────────────────────────────────────────────────
/** Nach der Glückwunsch-Mail: genau ein Auftrag. Zweimal gerufen = kein zweiter (Schlüssel). null = nichts angelegt. */
export async function annahmeAnrufAnlegen(ref: string, jetzt = new Date()): Promise<number | null> {
  const schluessel = anruflisteSchluessel("annahme", ref);
  const [da] = (await sqlPool`SELECT id FROM fiaon_betreiber_todos WHERE schluessel = ${schluessel} LIMIT 1`.catch(() => [])) as any[];
  if (da) return null;
  const [zeilen, t] = await Promise.all([zeilenLesen([ref]), teamLesen()]);
  const z = zeilen.get(ref);
  if (!z || !z.auftrag_mail_am || storniert(z)) return null;
  const e = einAus(z, t.wer, t.team); const frist = annahmeFrist(new Date(z.auftrag_mail_am)); const a = annahmeAufgabe(e, annahmeFristText(frist, jetzt));
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  const r = await auftragFuerKunden({
    personId: e.clientId, ref, ...(t.wer ? { agentId: t.wer.id, vorrang: true } : { anBetreiber: true }), dringend: true, faelligAm: berlinToday(frist),
    titel: a.titel, text: anrufTextBauen({ wissen: a.wissen, sagen: a.sagen, achtung: ANNAHME_ACHTUNG }), schluessel, quelle: "global", bereich: "konten", link: START,
    autorName: "FIAON Global", anlageText: `Angelegt nach der Annahme von ${e.angebotRef}. Frist: ${annahmeFristText(frist, jetzt)}.`,
  } as any);
  if (r?.id) console.log(`[ANNAHME-ANRUF] ${e.angebotRef}: Auftrag #${r.id}, Frist ${frist.toISOString()}.`);
  return r?.id ? Number(r.id) : null;
}

// ── 3. Die Gruppe ────────────────────────────────────────────────────────────
/** Ein Klick im Schritt „WhatsApp-Gruppe“. Der Aufrufer hat geprüft, dass die Aufgabe dieser Person gehört. */
export async function annahmeGruppe(t: { id: number; ref: string }, keine: boolean, agent: Wer): Promise<{ meldung: string } | { fehler: string }> {
  // E-688 (Justin, 31.12.2026): Die Gruppe kommt erst NACH dem Gespräch — ohne eingetragenes „Erreicht …“ gibt es keine.
  const [gesprochen] = (await sqlPool`SELECT 1 FROM fiaon_betreiber_todo_beitraege WHERE todo_id = ${t.id} AND text LIKE ${`${ANNAHME_ERREICHT_VORNE}%`} LIMIT 1`) as any[];
  if (!gesprochen) return { fehler: "Erst anrufen und das Ergebnis eintragen. Danach kommt die Gruppe." };
  const text = keine ? ANNAHME_GRUPPE_KEINE : ANNAHME_GRUPPE_FERTIG;
  const { auftragBeitrag } = await import("./fiaon-auftraege");
  const [doppelt] = (await sqlPool`SELECT 1 FROM fiaon_betreiber_todo_beitraege WHERE todo_id = ${t.id} AND text = ${text} LIMIT 1`) as any[];
  if (!doppelt) {
    await auftragBeitrag(t.id, { autorArt: "agent", autorName: agent.name, autorAgentId: agent.id, art: "kommentar", text }, sqlPool, { doppeltErlaubt: true });
    const { globalNotizSchreiben } = await import("./fiaon-global-bereich");
    await globalNotizSchreiben(t.ref, { text: keine ? `WhatsApp-Gruppe: Der Kunde möchte keine (${agent.name}).` : `WhatsApp-Gruppe mit dem Kunden erstellt (${agent.name}).`, sichtbar: false }, agent).catch(() => {});
  }
  return { meldung: keine ? "Gespeichert. Alles läuft dann per E-Mail und Telefon." : "Gespeichert: Die Gruppe steht. Gut gemacht!" };
}

// ── 4. Der Wächter ───────────────────────────────────────────────────────────
export interface AnnahmeWaechterErgebnis { angelegt: number; erinnert: number; gemeldet: number; geschlossen: number; uebergeben: number; nachgeholt: number }
let laeuft = false;
export async function annahmeWaechter(jetzt = new Date()): Promise<AnnahmeWaechterErgebnis> {
  const erg: AnnahmeWaechterErgebnis = { angelegt: 0, erinnert: 0, gemeldet: 0, geschlossen: 0, uebergeben: 0, nachgeholt: 0 };
  if (laeuft) return erg;
  laeuft = true;
  try {
    const auftraege = (await sqlPool`
      SELECT g.ref, g.auftrag_mail_am, t.id AS todo_id, t.status, t.zustaendig_agent_id, ag.email, ag.first_name, ag.name AS agent_name,
             COALESCE((SELECT json_agg(b.text ORDER BY b.id) FROM fiaon_betreiber_todo_beitraege b WHERE b.todo_id = t.id AND (b.text LIKE 'Anruf: %' OR b.text LIKE 'Gruppe: %' OR b.text LIKE 'Frist: %')), '[]'::json) AS beitraege,
             -- Schon angerufen, aber noch nichts eingetragen? Dann ist die Frist gehalten (das Plattform-Telefon schreibt jeden Anruf mit).
             EXISTS (SELECT 1 FROM fiaon_calls c WHERE c.richtung = 'raus' AND c.beginn >= g.auftrag_mail_am AND LENGTH(regexp_replace(COALESCE(a.kunde->>'telefon', ''), '\\D', '', 'g')) >= 7
                      AND RIGHT(regexp_replace(COALESCE(c.nummer, ''), '\\D', '', 'g'), 9) = RIGHT(regexp_replace(a.kunde->>'telefon', '\\D', '', 'g'), 9)) AS telefoniert
        FROM fiaon_global_auftraege g JOIN fiaon_global_angebote a ON a.id = g.angebot_id
        LEFT JOIN fiaon_betreiber_todos t ON t.schluessel = ${"global:anrufliste:annahme:"} || g.ref
        LEFT JOIN fiaon_agents ag ON ag.id = t.zustaendig_agent_id
       WHERE g.auftrag_mail_am >= ${new Date(ANNAHME_AB)} AND g.auftrag_mail_fehler IS NULL AND g.ist_test_am IS NULL AND a.status = 'angenommen'
         AND a.schalter::text LIKE '%pruefung%' AND (t.id IS NULL OR t.status <> 'erledigt') AND g.auftrag_mail_am < ${new Date(jetzt.getTime() - 3 * 60_000)}
       ORDER BY g.auftrag_mail_am LIMIT 200`) as any[];
    if (auftraege.length) {
      const mitAufgabe = auftraege.filter((x) => x.todo_id);
      const karten = await annahmeKarten(mitAufgabe.map((x) => ({ ref: String(x.ref), beitraege: (x.beitraege ?? []) as string[] })), jetzt);
      const { alarmMelden, alarmVorbei } = await import("./fiaon-system-alarme");
      const { auftragBeitrag, auftragErledigen } = await import("./fiaon-auftraege");
      for (const x of auftraege) {
        if (!x.todo_id) { if (await annahmeAnrufAnlegen(String(x.ref), jetzt)) erg.angelegt += 1; continue; }
        const k = karten.get(String(x.ref)); const id = Number(x.todo_id); const beitraege = (x.beitraege ?? []) as string[];
        if (!k || k.fertig) {
          const grund = k ? "Gratuliert, Gruppe geklärt, Rechnung bezahlt" : "Auftrag beendet";
          if (await auftragErledigen(id, { art: "auto", von: "System", autorArt: "system", ereignis: grund, beitragText: `Erledigt: ${grund}.` })) erg.geschlossen += 1;
          await alarmVorbei(ALARM(String(x.ref)), grund);
          continue;
        }
        if (k.karte.versucht || x.telefoniert) { await alarmVorbei(ALARM(String(x.ref)), "Der Kunde wurde angerufen"); continue; }
        if (!annahmeRufzeit(jetzt)) continue;
        const rest = (k.frist.getTime() - jetzt.getTime()) / 60_000; const wer = String(x.first_name || x.agent_name || "Hallo");
        if (rest > 0 && rest <= ANNAHME_ERINNERN_MINUTEN && !beitraege.includes("Frist: erinnert")) {
          await auftragBeitrag(id, { autorArt: "system", autorName: "FIAON Global", art: "status", text: "Frist: erinnert" }, sqlPool, { doppeltErlaubt: true });
          await sqlPool`UPDATE fiaon_betreiber_todos SET agent_gelesen_am = NULL, neu_seit = NOW(), updated_at = NOW() WHERE id = ${id}`;
          if (x.email) await mailAnTeam(String(x.email), wer, `Bitte jetzt anrufen: ${k.name}`, `${wer}, ${k.name} wartet auf deinen Glückwunsch-Anruf. Die Frist: ${k.karte.fristText}. Der Leitfaden und die Nummer stehen auf deiner Startseite.`, START);
          erg.erinnert += 1;
        } else if (rest <= 0) {
          const titel = `Glückwunsch-Anruf überfällig: ${k.name}`;
          const m = await alarmMelden(ALARM(String(x.ref)), { quelle: "annahme-anruf", stufe: "rot", titel, link: "/chef/s/global-auftraege",
            text: `Der Kunde ist angenommen, aber noch nicht angerufen worden. Frist: ${k.karte.fristText}. Zuständig: ${x.agent_name ?? "niemand"}.` } as any);
          if (m.neu) {
            const { AUFRUF_MELDUNG_AN } = await import("./fiaon-global-angebot-aufrufe");
            await mailAnTeam(AUFRUF_MELDUNG_AN, "Justin", titel, `${k.name} ist angenommen, wurde aber noch nicht angerufen. Frist: ${k.karte.fristText}. Zuständig ist ${x.agent_name ?? "niemand"}.`, "/chef/s/global-auftraege");
            erg.gemeldet += 1;
          }
        }
      }
    }
    erg.uebergeben = await kontoUebergaben(jetzt);
    erg.nachgeholt = await import("./fiaon-annahme-verpasst").then((m) => m.verpasstNachholen(jetzt)).catch((e) => { console.error("[ANNAHME-ANRUF] Nachricht nachholen:", String(e).slice(0, 200)); return 0; });
    return erg;
  } finally { laeuft = false; }
}
async function mailAnTeam(an: string, name: string, betreff: string, text: string, pfad: string): Promise<void> {
  const { eigeneMailSenden } = await import("./fiaon-brevo");
  await eigeneMailSenden({ an, name, betreff, text, knoepfe: [{ text: "Jetzt öffnen", url: absoluteUrl(pfad) }] } as any).catch((e) => console.error("[ANNAHME-ANRUF] Mail ans Team:", String(e).slice(0, 160)));
}

/** Nach der EIN: „Konto und Karte eröffnen“. Station „konto“ erledigt oder entfallen → der Auftrag geht von selbst zu. */
async function kontoUebergaben(jetzt: Date): Promise<number> {
  const zeilen = (await sqlPool`
    SELECT g.ref, g.gesellschaft, g.storniert_am, COALESCE((SELECT b.person_id FROM fiaon_applications b WHERE b.ref = g.ref LIMIT 1), a.person_id) AS person_id, a.kunde, a.schalter, t.id AS todo_id, t.status AS todo_status,
           (SELECT s.status FROM fiaon_global_schritte s WHERE s.ref = g.ref AND s.schluessel = 'ein' LIMIT 1) AS ein,
           (SELECT s.status FROM fiaon_global_schritte s WHERE s.ref = g.ref AND s.schluessel = 'konto' LIMIT 1) AS konto
      FROM fiaon_global_auftraege g JOIN fiaon_global_angebote a ON a.id = g.angebot_id
      LEFT JOIN fiaon_betreiber_todos t ON t.schluessel = ${"global:konto-karte:"} || g.ref
     WHERE g.auftrag_mail_am >= ${new Date(ANNAHME_AB)} AND g.bezahlt_am IS NOT NULL AND g.ist_test_am IS NULL LIMIT 300`) as any[];
  let n = 0; let person: Mensch | null | undefined;
  for (const z of zeilen) {
    const zu = !!z.storniert_am || ["erledigt", "entfaellt"].includes(String(z.konto ?? ""));
    if (z.todo_id) {
      if (zu && z.todo_status !== "erledigt") {
        const { auftragErledigen } = await import("./fiaon-auftraege");
        await auftragErledigen(Number(z.todo_id), { art: "auto", von: "System", autorArt: "system", ereignis: "US-Geschäftskonto erledigt oder Auftrag beendet", beitragText: "Erledigt: Das US-Geschäftskonto steht im Fahrplan auf erledigt." });
      }
      continue;
    }
    if (zu || String(z.ein ?? "") !== "erledigt" || !annahmeRufzeit(jetzt)) continue;
    if (person === undefined) person = await kontoPerson();
    const T = kontoAuftragText({ gesellschaft: String(objekt(z.gesellschaft).name ?? "").trim() || String(objekt(objekt(z.schalter).llc).wunsch ?? "").trim(), kunde: annahmeAnsprache(objekt(z.kunde) as any) || "dem Kunden" });
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    const r = await auftragFuerKunden({
      personId: z.person_id != null ? Number(z.person_id) : null, ref: String(z.ref), ...(person ? { agentId: person.id, vorrang: true } : { anBetreiber: true }), dringend: true,
      titel: T.titel, text: T.text, schluessel: KONTO_SCHLUESSEL(String(z.ref)), quelle: "global", bereich: "konten", link: globalOfficeAuftragPfad(String(z.ref)), autorName: "FIAON Global",
      anlageText: "Angelegt vom System: Die EIN ist da.",
    } as any);
    if (r?.id) n += 1;
  }
  return n;
}
