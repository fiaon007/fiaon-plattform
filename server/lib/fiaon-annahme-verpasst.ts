// ═══════════════════════════════════════════════════════════════════════════
// E-688 (31.12.2026): NICHT ERREICHT — Glückwunsch und Rechnung per E-Mail und WhatsApp, mit einem Klick
//
//   verpasstAngebote()  was der Knopf für jede offene Glückwunsch-Zeile tun würde (nur lesen): Adresse, Weg für WhatsApp, Texte, „heute schon“
//   verpasstSenden()    schickt beides und trägt es in Aufgabe, Akte und Mail-Protokoll ein — höchstens einmal am Tag je Weg
//   verpasstNachholen() das Sicherheitsnetz: vergessen? Dann geht sie nach 15 Minuten von selbst hinaus (Schalter annahme_verpasst_auto, Vorgabe AUS)
//
// WHATSAPP: Hat der Kunde in den letzten 24 Stunden geschrieben, geht der Text frei hinaus; sonst als Vorlage (fiaon_gl_annahme_verpasst). Solange
// Meta die Vorlage nicht freigegeben hat, öffnet die Seite WhatsApp mit dem fertigen Text („selbst“) — die Person drückt dort auf Senden.
// Texte: shared/fiaon-annahme-anruf.ts · Seite: client/src/pages/agent/anrufliste.tsx · Prüfstand: scripts/pruef-e680-annahme-anruf.ts
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { absoluteUrl } from "../fiaon-base-url";
import { anruflisteSchluessel } from "../../shared/fiaon-anrufliste";
import { nummerFuerWhatsApp, waKanonisch } from "../../shared/fiaon-whatsapp-erlaubnis";
import {
  VERPASST_AUTO_MINUTEN, VERPASST_AUTO_SCHALTER, VERPASST_MAIL_VORNE, VERPASST_OHNE, VERPASST_VORLAGE, VERPASST_WA_VORNE, annahmeRufzeit, verpasstMail, verpasstWhatsApp, verpasstWunsch, type AnnahmeEin, type VerpasstAngebot,
} from "../../shared/fiaon-annahme-anruf";

type Wer = { id: number; name: string };
export interface VerpasstQuelle { ref: string; ein: AnnahmeEin; kunde: Record<string, any>; personId: number | null }

const mailGueltig = (roh: unknown): string | null => {
  const m = String(roh ?? "").trim().toLowerCase();
  return /^[^\s@<>",]+@[^\s@<>",]+\.[a-z]{2,}$/.test(m) ? m : null;
};
/** Die Nummer aus dem Vertrag, fertig für WhatsApp. Beginnt sie mit 0, zählt das Land des Kunden (sonst würde aus jeder Nummer eine deutsche). */
export function verpasstNummer(kunde: Record<string, any>): string | null {
  const roh = String(kunde.telefon ?? "").trim();
  if (!roh) return null;
  const land = /^(AT|CH)$/.test(String(kunde.land ?? "").trim().toUpperCase()) ? (String(kunde.land).trim().toUpperCase() as "AT" | "CH") : "DE";
  return /^0[1-9]/.test(roh.replace(/[^\d+]/g, "")) ? nummerFuerWhatsApp(roh, land) : waKanonisch(roh);
}
const uhr = (d: unknown): string => {
  const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(d as string));
  return `${t.find((x) => x.type === "hour")?.value}:${t.find((x) => x.type === "minute")?.value} Uhr`;
};

interface Rechnung { zweck: string; seite: string }
async function rechnungen(refs: string[]): Promise<Map<string, Rechnung>> {
  const z = (await sqlPool`
    SELECT ref, payment_reference FROM fiaon_applications
     WHERE ref = ANY(${refs}) AND payment_reference IS NOT NULL AND paid_at IS NULL AND cancelled_at IS NULL AND COALESCE(payment_status, '') <> 'paid'`) as any[];
  return new Map(z.map((x) => [String(x.ref), { zweck: String(x.payment_reference), seite: absoluteUrl(`/zahlung/${encodeURIComponent(String(x.payment_reference))}?bereich=business`) }]));
}
/** Was heute schon hinausging: je Auftrag die Uhrzeit von Mail und WhatsApp (aus dem Verlauf der Aufgabe). */
async function heuteSchon(refs: string[], jetzt: Date): Promise<Map<string, { mail: string | null; wa: string | null }>> {
  const z = (await sqlPool`
    SELECT t.schluessel, b.text, b.created_at FROM fiaon_betreiber_todo_beitraege b JOIN fiaon_betreiber_todos t ON t.id = b.todo_id
     WHERE t.schluessel = ANY(${refs.map((r) => anruflisteSchluessel("annahme", r))}) AND (b.text LIKE ${`${VERPASST_MAIL_VORNE}%`} OR b.text LIKE ${`${VERPASST_WA_VORNE}%`})
       AND (b.created_at AT TIME ZONE 'Europe/Berlin')::date = ${berlinToday(jetzt)}::date ORDER BY b.id`) as any[];
  const aus = new Map(refs.map((r) => [r, { mail: null as string | null, wa: null as string | null }]));
  for (const x of z) { const e = aus.get(String(x.schluessel).split(":").pop()!); if (e) e[String(x.text).startsWith("Mail: ") ? "mail" : "wa"] = uhr(x.created_at); }
  return aus;
}
/** Kann die Plattform die WhatsApp selbst schicken? „text“ = Fenster offen, „vorlage“ = Meta hat die Vorlage freigegeben, null = nein. */
async function waWeg(nummer: string): Promise<"text" | "vorlage" | null> {
  const wa = await import("./fiaon-whatsapp");
  if (!wa.waKonfig().bereit) return null;
  if (await wa.fensterOffen(nummer).catch(() => false)) return "text";
  return (await wa.freigegebeneVorlagen().catch(() => new Set<string>())).has(VERPASST_VORLAGE) ? "vorlage" : null;
}

export async function verpasstAngebote(quellen: VerpasstQuelle[], jetzt = new Date()): Promise<Map<string, VerpasstAngebot>> {
  const aus = new Map<string, VerpasstAngebot>();
  if (!quellen.length) return aus;
  const refs = quellen.map((q) => q.ref);
  const [re, heute] = await Promise.all([rechnungen(refs), heuteSchon(refs, jetzt)]);
  const wunsch = verpasstWunsch(jetzt);
  await Promise.all(quellen.map(async (q) => {
    const r = re.get(q.ref);
    if (!r) return;
    const an = mailGueltig(q.kunde.email), nr = verpasstNummer(q.kunde), h = heute.get(q.ref)!;
    if (!an && !nr) return;
    const M = verpasstMail(q.ein, q.ein.anrufer, wunsch), text = verpasstWhatsApp(q.ein.kunde, q.ein.anrufer, r.seite, wunsch);
    aus.set(q.ref, {
      mail: an ? { an, heute: h.mail } : null,
      wa: nr ? { weg: (await waWeg(nr)) ? "auto" : "selbst", link: `https://wa.me/${nr}?text=${encodeURIComponent(text)}`, heute: h.wa } : null,
      betreff: M.betreff, mailText: [...M.absaetze, `[${M.knopf}]`, ...M.danach, M.gruss], waText: text,
    });
  }));
  return aus;
}

/** Die letzte WhatsApp des Kunden seit der Annahme — so sieht die anrufende Person seine Antwort („Bitte um 15 Uhr“) in der Zeile. */
export async function kundenAntworten(liste: { ref: string; kunde: Record<string, any>; seit: Date }[]): Promise<Map<string, string>> {
  const mit = liste.map((x) => ({ ...x, nr: verpasstNummer(x.kunde) })).filter((x) => x.nr);
  if (!mit.length) return new Map();
  const z = (await sqlPool`
    SELECT DISTINCT ON (nummer) nummer, text, empfangen_am FROM fiaon_whatsapp
     WHERE richtung = 'rein' AND nummer = ANY(${mit.map((x) => x.nr!)}) AND empfangen_am >= ${new Date(Math.min(...mit.map((x) => x.seit.getTime())))}
     ORDER BY nummer, id DESC`.catch(() => [])) as any[];
  const je = new Map(z.map((x) => [String(x.nummer), x])); const aus = new Map<string, string>();
  for (const x of mit) {
    const a = je.get(x.nr!);
    if (a && new Date(a.empfangen_am).getTime() >= x.seit.getTime()) aus.set(x.ref, `Um ${uhr(a.empfangen_am)} auf WhatsApp: „${String(a.text ?? "").replace(/\s+/g, " ").trim().slice(0, 220) || "Bild oder Datei"}“`);
  }
  return aus;
}

/**
 * „Nicht erreicht“ ohne Nachricht gespeichert: Der Satz sagt es, solange heute auf keinem Weg etwas hinausging. Er steht in der Antwort des Servers und
 * kommt darum auch auf einer Seite an, die noch von vor dem Einbau des Knopfs offen ist (31.12.: fünf Kunden, zweimal nicht erreicht, keine Nachricht).
 */
export async function verpasstFehltSatz(ref: string, jetzt = new Date()): Promise<string> {
  const { annahmeVerpasstLesen } = await import("./fiaon-annahme-anruf");
  const q = await annahmeVerpasstLesen(ref);
  if (!q || !(await rechnungen([ref])).get(ref)) return "";
  const h = (await heuteSchon([ref], jetzt)).get(ref)!;
  if (h.mail || h.wa || !(mailGueltig(q.kunde.email) || verpasstNummer(q.kunde))) return "";
  if (await verpasstAutoAn()) return `Deine Nachricht mit der Rechnung geht in ${VERPASST_AUTO_MINUTEN} Minuten von selbst hinaus. Schneller geht es mit dem Knopf „Speichern, E-Mail und WhatsApp senden“.`;
  return "Der Kunde hat noch KEINE Nachricht von dir bekommen. Drück noch einmal auf „Nicht erreicht“ und dann auf den großen Knopf „Speichern, E-Mail und WhatsApp senden“. Siehst du den Knopf nicht, lade die Seite einmal neu (F5).";
}

export const verpasstAutoAn = async (): Promise<boolean> =>
  ["1", "an", "true", "ja"].includes(String(((await sqlPool`SELECT value FROM fiaon_settings WHERE key = ${VERPASST_AUTO_SCHALTER} LIMIT 1`.catch(() => [])) as any[])[0]?.value ?? "").trim().toLowerCase());
/**
 * Justin, 31.12.2026: „… dass er, wenn er den Klienten nicht erreicht, AUTOMATISCH eine E-Mail und WhatsApp senden kann.“ Steht heute zuletzt „Nicht
 * erreicht“ in der Zeile und ging dem Kunden diese Nachricht noch nie zu, schickt die Plattform sie nach einer Viertelstunde im Namen der zuständigen
 * Person. Genau einmal je Kunde (jede weitere nur mit einem Klick), nur in der Rufzeit. „Ohne Nachricht speichern“ gilt als Nein; wer erreicht wurde,
 * schon bezahlt hat oder nicht mehr kontaktiert werden will, bekommt nichts (das prüft verpasstSenden).
 */
export async function verpasstNachholen(jetzt = new Date()): Promise<number> {
  if (!annahmeRufzeit(jetzt) || !(await verpasstAutoAn())) return 0;
  const zeilen = (await sqlPool`
    SELECT t.id, SPLIT_PART(t.schluessel, ':', 4) AS ref, a.id AS agent_id, a.name
      FROM fiaon_betreiber_todos t JOIN fiaon_agents a ON a.id = t.zustaendig_agent_id
      JOIN LATERAL (SELECT b.id, b.text, b.created_at FROM fiaon_betreiber_todo_beitraege b WHERE b.todo_id = t.id AND b.text LIKE 'Anruf: %' ORDER BY b.id DESC LIMIT 1) l ON TRUE
     WHERE t.schluessel LIKE ${`${anruflisteSchluessel("annahme", "")}%`} AND t.status <> 'erledigt'
       AND l.text LIKE 'Anruf: Nicht erreicht%' AND l.created_at <= ${new Date(jetzt.getTime() - VERPASST_AUTO_MINUTEN * 60_000)}
       AND (l.created_at AT TIME ZONE 'Europe/Berlin')::date = ${berlinToday(jetzt)}::date
       AND NOT EXISTS (SELECT 1 FROM fiaon_betreiber_todo_beitraege b WHERE b.todo_id = t.id
                        AND ((b.id > l.id AND b.text = ${VERPASST_OHNE}) OR b.text LIKE ${`${VERPASST_MAIL_VORNE}%`} OR b.text LIKE ${`${VERPASST_WA_VORNE}%`}))
     ORDER BY l.created_at LIMIT 20`) as any[];
  let n = 0;
  for (const z of zeilen) {
    const r = await verpasstSenden({ id: Number(z.id), ref: String(z.ref) }, { id: Number(z.agent_id), name: String(z.name) }, false, jetzt).catch((e) => { console.error(`[ANNAHME-VERPASST] ${z.ref}: Nachholen:`, String(e).slice(0, 200)); return null; });
    if (!r?.mailRaus && !r?.waRaus) continue;
    n += 1;
    const { auftragBeitrag } = await import("./fiaon-auftraege");
    await auftragBeitrag(Number(z.id), { autorArt: "system", autorName: "FIAON Global", art: "status", text: `Von selbst geschickt, ${VERPASST_AUTO_MINUTEN} Minuten nach „Nicht erreicht“: ${[r.mailRaus ? "E-Mail" : "", r.waRaus ? "WhatsApp" : ""].filter(Boolean).join(" und ")}.` }, sqlPool, { doppeltErlaubt: true }).catch(() => {});
  }
  if (n) console.log(`[ANNAHME-VERPASST] ${n} Nachricht(en) von selbst nachgeholt.`);
  return n;
}

export interface VerpasstErgebnis { satz: string; mailRaus: boolean; waRaus: boolean }
/**
 * Beides schicken. Der Aufrufer hat geprüft, dass die Aufgabe dieser Person gehört. `selbst` = die Seite hat WhatsApp mit dem fertigen Text schon
 * geöffnet (dann schickt der Server nichts und trägt nur das ein). Geht ein Weg nicht, geht der andere trotzdem — und der Satz sagt es ehrlich.
 */
const unterwegs = new Set<number>();
export async function verpasstSenden(t: { id: number; ref: string }, agent: Wer, selbst: boolean, jetzt = new Date()): Promise<VerpasstErgebnis> {
  if (unterwegs.has(t.id)) return { satz: "Die Nachricht ist gerade schon unterwegs.", mailRaus: false, waRaus: false };
  unterwegs.add(t.id);
  try { return await senden(t, agent, selbst, jetzt); } finally { unterwegs.delete(t.id); }
}
async function senden(t: { id: number; ref: string }, agent: Wer, selbst: boolean, jetzt: Date): Promise<VerpasstErgebnis> {
  const { annahmeVerpasstLesen } = await import("./fiaon-annahme-anruf");
  const q = await annahmeVerpasstLesen(t.ref); const r = q ? (await rechnungen([t.ref])).get(t.ref) : null;
  if (!q || !r) return { satz: "Es ging keine Nachricht hinaus: Die Rechnung ist schon bezahlt oder der Auftrag ist beendet.", mailRaus: false, waRaus: false };
  const an = mailGueltig(q.kunde.email), nr = verpasstNummer(q.kunde), wunsch = verpasstWunsch(jetzt); const heute = (await heuteSchon([t.ref], jetzt)).get(t.ref)!;
  const { kontaktSperreFinden } = await import("./fiaon-kontakt-sperre");
  const sperre = await kontaktSperreFinden({ firmaId: null, personId: q.personId, email: an, telefon: q.kunde.telefon ?? null });
  if (sperre) return { satz: `Es ging keine Nachricht hinaus. Nicht mehr kontaktieren: ${sperre.satz}.`, mailRaus: false, waRaus: false };
  const { auftragBeitrag } = await import("./fiaon-auftraege"); const { globalNotizSchreiben } = await import("./fiaon-global-bereich");
  const eintragen = async (text: string, notiz: string) => {
    await auftragBeitrag(t.id, { autorArt: "agent", autorName: agent.name, autorAgentId: agent.id, art: "kommentar", text }, sqlPool, { doppeltErlaubt: true });
    await globalNotizSchreiben(t.ref, { text: `${notiz} (${agent.name}).`, sichtbar: false }, agent).catch(() => {});
  };

  // ── E-Mail mit der Rechnung im Anhang ──
  let mailRaus = false, mailSatz = "";
  if (!an) mailSatz = "Am Auftrag steht keine gültige E-Mail-Adresse.";
  else if (heute.mail) mailSatz = `Die E-Mail ging heute schon um ${heute.mail} hinaus.`;
  else {
    const { globalRechnungPdf } = await import("./fiaon-global-auftrag");
    const M = verpasstMail(q.ein, agent.name, wunsch); const pdf = await globalRechnungPdf(t.ref).catch(() => null);
    const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const { freitextSenden } = await import("../mail/motor"); const { GLOBAL_ROLLEN } = await import("../../shared/fiaon-global");
    const s = pdf ? await freitextSenden({
      an, betreff: M.betreff, absender: "welcome", text: [...M.absaetze, r.seite, ...M.danach, M.gruss].join("\n\n"), anhaenge: [{ name: pdf.dateiname, inhalt: pdf.pdf }],
      baustein: {
        betreff: M.betreff, preheader: M.preheader, titel: esc(M.titel), persoenlich: true, bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
        absaetze: [...M.absaetze.map(esc), ...M.danach.map(esc), M.gruss.split("\n").map(esc).join("<br>")], knopf: { text: M.knopf, url: r.seite }, knopfNach: M.absaetze.length,
      },
    }) : { ok: false, messageId: null, grund: "Rechnung ließ sich nicht erzeugen" };
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({ event: "global_annahme_verpasst", personId: q.personId, empfaenger: an, status: s.ok ? "versandt" : "fehlgeschlagen", grund: s.ok ? null : s.grund ?? null, ausgeloestVon: agent.name, ausgeloestAgentId: agent.id, brevoMessageId: s.messageId, payload: { ref: t.ref } });
    mailRaus = s.ok;
    if (s.ok) { await eintragen(`${VERPASST_MAIL_VORNE} an ${an}.`, `Nicht erreicht: E-Mail mit Glückwunsch und Rechnung an ${an}`); mailSatz = "Die E-Mail ist raus."; }
    else mailSatz = "Die E-Mail ging NICHT hinaus. Bitte gleich noch einmal versuchen.";
  }

  // ── WhatsApp: von selbst, oder die Seite hat sie auf dem Gerät der Person geöffnet ──
  let waRaus = false, waSatz = "";
  if (!nr) waSatz = "Für WhatsApp fehlt die Nummer.";
  else if (heute.wa) waSatz = `Die WhatsApp ging heute schon um ${heute.wa} hinaus.`;
  else {
    const weg = selbst ? null : await waWeg(nr);
    if (selbst) {
      await eintragen(`${VERPASST_WA_VORNE} in WhatsApp geöffnet.`, "Nicht erreicht: WhatsApp mit Glückwunsch und Rechnung vom eigenen Handy"); waRaus = true;
      waSatz = "WhatsApp hat sich mit dem fertigen Text geöffnet. Drück dort auf Senden.";
    } else if (!weg) waSatz = "Die WhatsApp konnte nicht von selbst hinausgehen. Öffne den Kunden noch einmal, wähle „Nicht erreicht“ und drück auf „WhatsApp selbst öffnen“.";
    else {
      const { waSenden } = await import("./fiaon-whatsapp");
      const s = await waSenden(nr, weg === "text" ? { text: verpasstWhatsApp(q.ein.kunde, agent.name, r.seite, wunsch) } : { vorlage: VERPASST_VORLAGE, werte: [q.ein.kunde, agent.name, wunsch], knopfWert: r.zweck }, { personId: q.personId, von: agent.name, absender: agent.name });
      waRaus = s.ok;
      if (s.ok) { await eintragen(`${VERPASST_WA_VORNE} gesendet.`, "Nicht erreicht: WhatsApp mit Glückwunsch und Rechnung"); waSatz = "Die WhatsApp ist raus."; }
      else { console.warn(`[ANNAHME-VERPASST] ${t.ref}: WhatsApp nicht gesendet:`, String(s.grund ?? "").slice(0, 200)); waSatz = "Die WhatsApp ging NICHT hinaus. Öffne den Kunden noch einmal, wähle „Nicht erreicht“ und drück auf „WhatsApp selbst öffnen“."; }
    }
  }
  return { satz: mailRaus && waRaus && !selbst ? "E-Mail und WhatsApp sind raus." : [mailSatz, waSatz].filter(Boolean).join(" "), mailRaus, waRaus };
}
