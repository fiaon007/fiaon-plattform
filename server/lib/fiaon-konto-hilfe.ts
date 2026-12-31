// ═══════════════════════════════════════════════════════════════════════════
// KONTO-HILFE: LESEN UND SENDEN (E-690, 31.12.2026)
//
//   kontoHilfeLesen()   was der Bereich „Konto-Hilfe“ in der Akte zeigt: Werte aus der Akte, Weg zum Kunden, letzte Hilfe je Feld
//   kontoHilfeSenden()  EIN Klick → der Kunde bekommt genau die Hilfe zu diesem Feld, dazu eine interne Zeile im Verlauf
//
// WEG: Hat der Kunde in den letzten 24 Stunden geschrieben, geht der Text per WhatsApp über die Firmennummer. Sonst (oder wenn WhatsApp nicht
// durchgeht) per E-Mail von welcome@. „selbst“ = die Seite hat WhatsApp mit dem fertigen Text geöffnet, dann trägt der Server nur ein.
// WANN: erst wenn die EIN da ist. Am Anfang braucht der Kunde nur die Zahlung und den Reisepass (Justin, 31.12.2026).
// Felder, Texte und Regeln: shared/fiaon-konto-felder.ts · Seite: client/src/components/global/KontoHilfe.tsx
// Prüfstände: scripts/pruef-e690-konto-hilfe.ts (rein), scripts/pruef-e690-konto-hilfe-db.ts (Versand mit Attrappe).
// ═══════════════════════════════════════════════════════════════════════════
import { KONTO_ANBIETER, KONTO_MAIL_SPERRE_MINUTEN, type KontoAnbieter } from "@shared/fiaon-konto-partner";
import {
  KONTO_HILFE_VERLAUF, kontoHilfeGeschickt, kontoHilfeNachricht, kontoHilfeVerlaufText, kontoHilfeZiel, kontoWerte, type KontoHilfeStand, type KontoHilfeWeg, type KontoWerte,
} from "@shared/fiaon-konto-felder";
import { US_BUNDESSTAATEN } from "@shared/fiaon-global-bereich";
import { sqlPool } from "./db-pool";
import { esc, kontoLageLesen, kontoMailStatus, kontoMercuryFrei } from "./fiaon-global-konto-mail";

type Wer = { id: number; name: string };
type Erg<T> = ({ ok: true } & T) | { ok: false; status: number; error: string };
const nein = (status: number, error: string) => ({ ok: false as const, status, error });

function objekt(roh: unknown): Record<string, any> {
  let v: unknown = roh;
  for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return {}; } }
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, any>) : {};
}
const mailGueltig = (roh: unknown): string | null => {
  const m = String(roh ?? "").trim().toLowerCase();
  return /^[^\s@<>",]+@[^\s@<>",]+\.[a-z]{2,}$/.test(m) ? m : null;
};
const uhr = (d: unknown): string => {
  const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(d as string));
  return `${t.find((x) => x.type === "hour")?.value}:${t.find((x) => x.type === "minute")?.value} Uhr`;
};
/** „Herr Muster“ — ohne Anrede Vor- und Nachname. */
const ansprache = (ap: Record<string, any>): string => {
  const a = String(ap.anrede ?? "").trim(), n = String(ap.nachname ?? "").trim();
  return n && (a === "Herr" || a === "Frau") ? `${a} ${n}` : [ap.vorname, ap.nachname].map((x) => String(x ?? "").trim()).filter(Boolean).join(" ");
};

interface HilfeLage {
  ref: string; personId: number | null; kunde: string; email: string | null; telefon: string | null; nummer: string | null; werte: KontoWerte; dran: boolean; dranSatz: string | null;
}
async function hilfeLage(ref: string): Promise<HilfeLage | null> {
  const k = await kontoLageLesen(ref);
  if (!k) return null;
  const { lageLesen } = await import("./fiaon-global-bereich");
  const l = await lageLesen(ref);
  if (!l) return null;
  const ap = objekt(l.akte.ansprechpartner), fa = objekt(l.akte.firma);
  const code = String(k.gesellschaft.bundesstaat ?? "").toUpperCase();
  const [z] = (await sqlPool`
    SELECT EXISTS (SELECT 1 FROM fiaon_global_schritte WHERE ref = ${ref} AND schluessel = 'ein' AND status = 'erledigt') AS ein,
           EXISTS (SELECT 1 FROM fiaon_global_schritte WHERE ref = ${ref} AND schluessel IN ('konto', 'karte_1') AND status IN ('in_arbeit', 'beantragt', 'erledigt')) AS konto`) as any[];
  const beendet = k.status === "storniert" || k.status === "offen";
  const dran = !beendet && (z?.ein === true || z?.konto === true || !!String(k.plus.ein ?? "").trim());
  const { verpasstNummer } = await import("./fiaon-annahme-verpasst");
  const telefon = String(ap.telefon ?? "").trim() || null, nummer = verpasstNummer({ telefon, land: fa.land });
  return {
    ref, personId: l.b?.person_id != null ? Number(l.b.person_id) : null, kunde: ansprache(ap), email: mailGueltig(k.email), telefon,
    nummer,
    werte: kontoWerte({
      firma: k.firma, gesellschaft: k.gesellschaft, plus: k.plus, bundesstaatName: US_BUNDESSTAATEN[code] ?? null, firmaAkte: fa,
      // Die Handynummer gleich so, wie das Formular sie braucht: mit Landesvorwahl, ohne die erste Null.
      ansprechpartner: { ...ap, telefon: nummer ? `+${nummer}` : ap.telefon },
      email: k.email, taetigkeitDe: k.taetigkeitDe, personNamen: k.personNamen,
    }),
    dran, dranSatz: dran ? null : k.status === "storniert" ? "Dieser Auftrag ist storniert." : "Konto und Karte kommen dran, sobald die Firma gegründet und die EIN da ist.",
  };
}

/** Ist das WhatsApp-Fenster offen und WhatsApp eingerichtet? */
async function waOffen(nummer: string | null): Promise<boolean> {
  if (!nummer) return false;
  const wa = await import("./fiaon-whatsapp");
  return wa.waKonfig().bereit && (await wa.fensterOffen(nummer).catch(() => false));
}

export async function kontoHilfeLesen(ref: string, wer: Wer): Promise<Erg<{ stand: KontoHilfeStand }>> {
  const l = await hilfeLage(ref);
  if (!l) return nein(404, "Diesen Auftrag gibt es nicht.");
  const [offen, mercuryFrei, mails, zeilen] = await Promise.all([
    waOffen(l.nummer), kontoMercuryFrei(), kontoMailStatus(ref),
    sqlPool`SELECT v.text, v.created_at, a.name FROM fiaon_global_verlauf v LEFT JOIN fiaon_agents a ON a.id = v.agent_id
             WHERE v.ref = ${ref} AND v.art = ${KONTO_HILFE_VERLAUF} ORDER BY v.id DESC LIMIT 400` as unknown as Promise<any[]>,
  ]);
  const laufend = KONTO_ANBIETER.filter((a) => mails[a].station?.status !== "erledigt" && (a !== "mercury" || mercuryFrei));
  const start = [...laufend].sort((a, b) => String(mails[b].gesendetAm ?? "").localeCompare(String(mails[a].gesendetAm ?? "")))[0] ?? "airwallex";
  const weg = offen ? "whatsapp" as const : l.email ? "mail" as const : null;
  return {
    ok: true, stand: {
      dran: l.dran, dranSatz: l.dranSatz, mercuryFrei, kunde: l.kunde, absender: wer.name, werte: l.werte, waNummer: l.nummer,
      kanal: { weg, satz: weg === "whatsapp" ? "Die Hilfe geht per WhatsApp." : weg === "mail" ? `Die Hilfe geht per E-Mail an ${l.email}.` : "In der Akte fehlt eine gültige E-Mail-Adresse." },
      start, geschickt: kontoHilfeGeschickt(zeilen.map((z) => ({ text: String(z.text), am: new Date(z.created_at).toISOString(), von: z.name ? String(z.name) : null }))),
    },
  };
}

const unterwegs = new Set<string>();
/** Ein Klick, eine Hilfe. `selbst` = die Seite hat WhatsApp mit dem fertigen Text geöffnet: hier wird nur eingetragen. */
export async function kontoHilfeSenden(ref: string, anbieter: KontoAnbieter, feld: unknown, wer: Wer, selbst: boolean): Promise<Erg<{ meldung: string; weg: KontoHilfeWeg }>> {
  const ziel = kontoHilfeZiel(anbieter, feld);
  if (!ziel) return nein(404, "Dieses Feld gibt es hier nicht.");
  const schluessel = `${ref}:${anbieter}:${ziel.key}`;
  if (unterwegs.has(schluessel)) return nein(409, "Diese Hilfe ist gerade schon unterwegs.");
  unterwegs.add(schluessel);
  try {
    const l = await hilfeLage(ref);
    if (!l) return nein(404, "Diesen Auftrag gibt es nicht.");
    if (!l.dran) return nein(409, l.dranSatz ?? "Konto und Karte sind noch nicht dran.");
    if (anbieter === "mercury" && !(await kontoMercuryFrei())) return nein(409, "Die Kreditkarte ist noch nicht freigegeben. Das schaltet die Leitung frei.");
    // Doppelklick: dieselbe Hilfe binnen drei Minuten geht nicht noch einmal hinaus.
    const zeilen = (await sqlPool`
      SELECT text, created_at FROM fiaon_global_verlauf WHERE ref = ${ref} AND art = ${KONTO_HILFE_VERLAUF} AND created_at > NOW() - make_interval(mins => ${KONTO_MAIL_SPERRE_MINUTEN}) ORDER BY id DESC`) as any[];
    const eben = kontoHilfeGeschickt(zeilen.map((z) => ({ text: String(z.text), am: new Date(z.created_at).toISOString(), von: null })))[`${anbieter}:${ziel.key}`];
    if (eben && (selbst || eben.weg !== "selbst")) return nein(409, `Diese Hilfe ging gerade schon um ${uhr(eben.am)} hinaus.`);
    const { kontaktSperreFinden } = await import("./fiaon-kontakt-sperre");
    const sperre = await kontaktSperreFinden({ firmaId: null, personId: l.personId, email: l.email, telefon: l.telefon });
    if (sperre) return nein(409, `Es ging nichts hinaus. Nicht mehr kontaktieren: ${sperre.satz}.`);

    const N = kontoHilfeNachricht({ anbieter, ziel, kunde: l.kunde, absender: wer.name, werte: l.werte });
    const eintragen = async (weg: KontoHilfeWeg) => {
      const { verlaufSchreiben } = await import("./fiaon-global-bereich");
      await verlaufSchreiben(ref, { art: KONTO_HILFE_VERLAUF, text: kontoHilfeVerlaufText(anbieter, ziel, weg), sichtbar: false, agentId: wer.id });
    };
    if (selbst) {
      if (!l.nummer) return nein(409, "Für WhatsApp fehlt die Nummer.");
      await eintragen("selbst");
      return { ok: true, meldung: "WhatsApp ist mit dem fertigen Text offen. Drück dort auf Senden.", weg: "selbst" };
    }
    if (await waOffen(l.nummer)) {
      const { waSenden } = await import("./fiaon-whatsapp");
      const w = await waSenden(l.nummer!, { text: N.whatsapp }, { personId: l.personId, von: wer.name, absender: wer.name });
      if (w.ok) { await eintragen("whatsapp"); return { ok: true, meldung: "Per WhatsApp geschickt.", weg: "whatsapp" }; }
      console.warn(`[KONTO-HILFE] ${ref}: WhatsApp nicht gesendet, es geht per E-Mail:`, String(w.grund ?? "").slice(0, 200));
    }
    if (!l.email) return nein(409, "Es ging nichts hinaus: In der Akte fehlt eine gültige E-Mail-Adresse.");
    const { freitextSenden } = await import("../mail/motor"); const { GLOBAL_ROLLEN } = await import("@shared/fiaon-global");
    const m = await freitextSenden({
      an: l.email, betreff: N.betreff, absender: "welcome", text: N.text,
      baustein: {
        betreff: N.betreff, preheader: N.preheader, titel: esc(N.titel), persoenlich: true, bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
        absaetze: [N.anrede, N.vorne, ...N.absaetze].map(esc).concat(N.kopie ? [`Zum Kopieren:<br><b>${esc(N.kopie)}</b>`] : [], [esc(N.schluss), `Herzliche Grüße<br>${N.gruss.split("\n").map(esc).join("<br>")}`]),
      },
    });
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({
      event: "global_konto_hilfe", personId: l.personId, empfaenger: l.email, status: m.ok ? "versandt" : "fehlgeschlagen", grund: m.ok ? null : m.grund ?? null,
      ausgeloestVon: wer.name, ausgeloestAgentId: wer.id, brevoMessageId: m.messageId, payload: { ref, anbieter, feld: ziel.key },
    });
    if (!m.ok) return nein(502, "Die E-Mail ging NICHT hinaus. Bitte gleich noch einmal versuchen.");
    await eintragen("mail");
    return { ok: true, meldung: `Per E-Mail geschickt an ${l.email}.`, weg: "mail" };
  } finally { unterwegs.delete(schluessel); }
}
