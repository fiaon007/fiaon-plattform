// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — „PERSÖNLICHES ANGEBOT ERSTELLEN“ AUS DEM OFFICE (Register E-578, 17.12.2026)
//
// Justin (Meeting 16.12.2026): Daniel soll per Klick einen direkten Angebotslink nach seinen Angaben erzeugen — statt des
// Honorarrechner-Links ein persönliches Kapital-Angebot (Fassung C) mit Prüfvorbehalt — seit E-584 (17.12.2026) als Unternehmer mit
// dem Knopf „Prüfung starten“: Der Klient unterschreibt und reicht ein, Justins Annahme schließt den Vertrag. Der Weg (Route: POST
// /api/fiaon/agent/firmen/:id/angebot in server/routes/fiaon-firmen.ts):
//   1. Karte lesen (404), Einstellung GLOBAL_VERKAUF wie der Honorarrechner (Kurs, Bürgin, Team, Deckel; Notschalter und fehlende
//      Bürgin sperren auch hier — ohne sie entsteht nirgends ein Angebot).
//   2. Eingabe prüfen (shared/fiaon-global-angebot-office.ts: Rahmen von/bis/vorgewählt auf dem Raster, Bundesstaat, Kontakt).
//   3. Was zu der Adresse schon besteht — DIESELBEN Sperren wie der Honorarrechner (verkaufAdresseLage):
//        offenes Kapital-C-Angebot      → KEIN zweites; dessen Link zurück (mit Hinweis), Zeile im Verlauf des Angebots
//        eingereichter Auftrag          → 409 (liegt bei Justin zur Prüfung)
//        angenommener Auftrag / Akte    → 409 (erst mit Justin klären)
//        abgelehnt / verfallen / Anfrage nach Prüfung geschlossen → 409 (neues Angebot nur nach Justins Entscheidung)
//   4. kapitalCAnlegen mit officeAngebotParameter (Prüfvorbehalt + freie Unterschrift + Unternehmer in EINEM INSERT), gültig sieben Tage.
//   5. Verlauf am Angebot („vom Office angelegt durch …“), Zeile an der Firmen-Karte, Mail an Justin (nur die Mail, keine Aufgabe —
//      handeln muss er erst bei „Kapital-Auftrag … prüfen“, wenn der Klient unterschrieben und „Prüfung starten“ geklickt hat).
//   KEINE Mail an den Kunden: Daniel schickt den Link selbst (die Sätze dafür kommen mit der Antwort zurück).
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { absoluteUrl } from "../fiaon-base-url";
import { angebotKundenPfad, angebotTokenErzeugen, verlaufAngebot, ensureAngebotTabellen } from "./fiaon-global-angebot";
import { verkaufEinstellung, verkaufAdresseLage, verkaufGeprueftSatz, verkaufMeldungMailen, type VerkaufEinstellungServer } from "./fiaon-global-verkauf";
import {
  OFFICE_ANGEBOT_GUELTIG_TAGE, OFFICE_ANGEBOT_LAENDER, officeAngebotWer, officeAngebotMaxUsd, officeAngebotEingabeLesen, officeAngebotParameter,
  officeAngebotKopie, officeAngebotMeldung, officePruefMail, type OfficeAngebotKopie, type OfficeAngebotFeld,
} from "@shared/fiaon-global-angebot-office";
import { verkaufUsd } from "@shared/fiaon-global-verkauf";

export type OfficeAngebotErgebnis =
  | { ok: true; neu: boolean; ref: string; link: string; gueltigBis: string; hinweis: string; kopie: OfficeAngebotKopie }
  | { ok: false; status: number; error: string; feld?: OfficeAngebotFeld };

const nein = (status: number, error: string, feld?: OfficeAngebotFeld): OfficeAngebotErgebnis => ({ ok: false, status, error, ...(feld ? { feld } : {}) });
const tagDe = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
/** jsonb als Objekt — auch wenn die Zeile es als JSON-Text trägt (Falle E-238). */
function alsObjekt(v: unknown): Record<string, unknown> {
  let x = v;
  for (let i = 0; i < 2 && typeof x === "string"; i++) { try { x = JSON.parse(x); } catch { return {}; } }
  return x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
}

/** Doppelklick, zweiter Tab: Für dieselbe Adresse läuft höchstens ein Anlegen zugleich (ein Server-Prozess). */
const laeuft = new Set<string>();

/** Warum die Einstellung kein Angebot zulässt — null = es geht. Für die Seite (Knopf grau mit Grund) und die Route. */
export function officeAngebotSperrGrund(est: Pick<VerkaufEinstellungServer, "grundAus" | "buergin">): string | null {
  if (!est.buergin) return "In der Einstellung fehlt die Bürgin — es lässt sich gerade kein Angebot anlegen. Bitte Justin Bescheid geben.";
  if (est.grundAus) return "Angebote aus dem System sind gerade ausgeschaltet (Notschalter). Bitte Justin fragen.";
  return null;
}

export async function officeAngebotAnlegen(
  firmaIdRoh: unknown,
  roh: unknown,
  agent: { id: number; name: string },
  est: VerkaufEinstellungServer = verkaufEinstellung(),
): Promise<OfficeAngebotErgebnis> {
  const firmaId = Number(firmaIdRoh);
  if (!Number.isInteger(firmaId) || firmaId <= 0) return nein(404, "Firma nicht gefunden.");
  const [firma] = (await sqlPool`SELECT id, person_id FROM fiaon_firmen_leads WHERE id = ${firmaId}`) as any[];
  if (!firma) return nein(404, "Firma nicht gefunden.");
  const sperre = officeAngebotSperrGrund(est);
  if (sperre || !est.buergin) return nein(503, sperre ?? "Einstellung unvollständig.");
  const p = officeAngebotEingabeLesen(roh, officeAngebotMaxUsd(est.selbstMaxUsd));
  if (!p.ok) return nein(400, p.error, p.feld);
  const e = p.eingabe;
  // E-580 (17.12.2026): „Nicht mehr kontaktieren“ an Karte, Person, Mail oder Nummer — KEIN Angebot und auch kein Link eines alten
  // (der ginge sonst per Hand an jemanden, der nicht mehr kontaktiert werden will). Vor allem anderen, mit Grund; aufheben nur die
  // Leitung (mit Grund). Lässt sich die Sperre nicht lesen, läuft es weiter — kapitalCAnlegen prüft sie noch einmal (angebotAnlageSperre).
  try {
    const { kontaktSperreFinden } = await import("./fiaon-kontakt-sperre");
    const ks = await kontaktSperreFinden({ firmaId, personId: firma.person_id ?? null, email: e.email, telefon: e.telefon });
    if (ks) return nein(409, `Nicht mehr kontaktieren: ${ks.satz}. Kein Angebot — aufheben kann nur die Leitung, mit Grund.`);
  } catch (x) { console.error(`[FIAON-OFFICE-ANGEBOT] Karte ${firmaId}: Kontakt-Sperre nicht lesbar:`, x); }
  if (laeuft.has(e.email)) return nein(409, "Für diese Adresse wird gerade schon ein Angebot angelegt — einen Moment, dann noch einmal.");
  laeuft.add(e.email);
  try {
    await ensureAngebotTabellen();
    const wer = officeAngebotWer(agent.name);
    const heute = berlinToday();
    const lage = await verkaufAdresseLage(e.email, heute);
    if (lage?.art === "offen") {
      // KEIN zweites Angebot: der Link des offenen (signiert wie überall: angebotTokenErzeugen), mit Hinweis — und eine Zeile im Verlauf.
      const link = absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(lage.ref, lage.gueltigBis)));
      await verlaufAngebot(Number(lage.zeile.id), wer, `Office: „Persönliches Angebot erstellen“ für diese Adresse erneut gedrückt (${agent.name}, Firmen-Karte ${firmaId}) — kein zweites Angebot, der Link dieses Angebots ging an ${agent.name} zurück.`, { firmaId, agentId: agent.id });
      const k = alsObjekt(lage.zeile.kunde) as { anrede?: string; vorname?: string; nachname?: string };
      const anrede = k.anrede === "Herr" || k.anrede === "Frau" ? k.anrede : "";
      return {
        ok: true, neu: false, ref: lage.ref, link, gueltigBis: lage.gueltigBis,
        hinweis: `Zu dieser Adresse ist schon ein Angebot offen (${lage.ref}, gültig bis ${tagDe(lage.gueltigBis)}) — es wurde KEIN zweites angelegt. Hier ist sein Link; Rahmen und Angaben sind die von damals.`,
        kopie: officeAngebotKopie({ anrede, vorname: String(k.vorname ?? e.vorname), nachname: String(k.nachname ?? e.nachname) }, { ref: lage.ref, link, gueltigBis: lage.gueltigBis }, agent.name),
      };
    }
    if (lage?.art === "eingereicht") return nein(409, `Zu dieser Adresse liegt schon ein unterschriebener Auftrag bei Justin zur Prüfung (${lage.ref}) — es entsteht kein neues Angebot.`);
    if (lage?.art === "angenommen") return nein(409, `Zu dieser Adresse gibt es schon den angenommenen Auftrag ${lage.ref} — kein zweites Angebot. Bitte mit Justin klären.`);
    if (lage?.art === "akte") return nein(409, `Zu dieser Adresse gibt es schon die Global-Akte ${lage.ref} — kein zweites Angebot. Bitte mit Justin klären.`);
    if (lage?.art === "geprueft") return nein(409, `Zu dieser Adresse ${verkaufGeprueftSatz(lage)} — ein neues Angebot gibt es nur nach Justins Entscheidung.`);

    const gueltigBis = new Date(Date.parse(`${heute}T12:00:00Z`) + OFFICE_ANGEBOT_GUELTIG_TAGE * 864e5).toISOString().slice(0, 10);
    const personId = Number(firma.person_id);
    const { kapitalCAnlegen } = await import("./fiaon-global-angebot-kapital-c");
    const erg = await kapitalCAnlegen({
      kunde: { art: "privat", anrede: e.anrede, vorname: e.vorname, nachname: e.nachname, email: e.email, telefon: e.telefon, land: e.land },
      buergin: est.buergin,
      parameter: officeAngebotParameter(e, est),
      gueltigBis,
      ...(Number.isInteger(personId) && personId > 0 ? { personId } : {}),
    }, wer);
    if (!erg.ok) {
      console.error(`[FIAON-OFFICE-ANGEBOT] Karte ${firmaId}: nicht angelegt: ${erg.error}`);
      return nein(erg.status >= 500 ? 500 : 400, `Das Angebot ist NICHT angelegt: ${erg.error}`);
    }
    const land = OFFICE_ANGEBOT_LAENDER.find((l) => l.kz === e.land)?.name ?? e.land;
    const zeile = `Persönliches Angebot ${erg.ref} angelegt — Kapitalrahmen ${verkaufUsd(e.vonUsd)} bis ${verkaufUsd(e.bisUsd)}, vorgewählt ${verkaufUsd(e.gewaehltUsd)}, ${e.bundesstaat}, Wohnsitz ${land}; gültig bis ${tagDe(gueltigBis)}. Prüfvorbehalt: Der Kunde unterschreibt und klickt „Prüfung starten“, Justin nimmt an — dann steht der Vertrag. Keine Mail an den Kunden — der Link geht persönlich.`;
    await verlaufAngebot(erg.id, wer, `Vom Office angelegt durch ${agent.name} (Raum Firmen, Karte ${firmaId}): Kapitalrahmen ${verkaufUsd(e.vonUsd)} bis ${verkaufUsd(e.bisUsd)}, vorgewählt ${verkaufUsd(e.gewaehltUsd)}; ${e.bundesstaat}; Wohnsitz ${land}. Keine Mail an den Kunden — der Link geht persönlich.`, { firmaId, agentId: agent.id });
    // Die Zeile an der Karte (art „global“, wie Buchung und Termin) — wer die Karte öffnet, sieht das Angebot im Verlauf.
    await sqlPool`
      INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
      VALUES (${firmaId}, ${agent.id}, ${agent.name}, 'global', 'angebot', ${zeile})`.catch((x) => console.error(`[FIAON-OFFICE-ANGEBOT] Karte ${firmaId}: Verlauf:`, x));
    // E-669: Stand die Karte auf „kein Interesse“, geht sie damit wieder auf (sonst fehlt er in den Listen und bekommt keine Erinnerung).
    await sqlPool`UPDATE fiaon_firmen_leads SET updated_at = NOW(), zustaendig_agent_id = COALESCE(zustaendig_agent_id, ${agent.id}), status = CASE WHEN status = 'kein_interesse' THEN 'in_arbeit' ELSE status END WHERE id = ${firmaId}`
      .catch((x) => console.error(`[FIAON-OFFICE-ANGEBOT] Karte ${firmaId}: Stand:`, x));
    const m = officeAngebotMeldung(e, { ref: erg.ref, gueltigBis, firmaId }, agent.name, est.kursUsdJeEur);
    void verkaufMeldungMailen(m.titel, m.text).catch((x) => console.error(`[FIAON-OFFICE-ANGEBOT] ${erg.ref}: Meldung an Justin:`, x));
    return {
      ok: true, neu: true, ref: erg.ref, link: erg.link, gueltigBis,
      hinweis: `Prüfungsseite ${erg.ref} ist angelegt — gültig bis ${tagDe(gueltigBis)}. Jetzt „Per E-Mail senden“ drücken und ihn fragen, ob sie angekommen ist. Startet er die Prüfung, prüft Justin und nimmt an.`,
      kopie: officeAngebotKopie(e, { ref: erg.ref, link: erg.link, gueltigBis }, agent.name),
    };
  } finally {
    laeuft.delete(e.email);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// E-597 (Meeting 18.12.2026): DIE PRÜF-MAIL MIT EINEM KNOPF + DER FOLGETERMIN
// Justin: „Es ist kein Angebot, sondern die Prüfung … exklusiver, automatisierter, besser dargestellt.“ Flo: „ich müsste das kopieren, in mein
// E-Mail gehen … das geht nicht über das Portal.“ Vorher → nachher: Daniel/Flo kopierten Link und Text in ihr eigenes Postfach → ein Knopf
// „Per E-Mail senden“: edle Mail aus dem Mail-Gerüst (FIAON Global), über welcome@ (Gmail, beste Zustellung) mit dem Namen der
// Gesprächsperson als Absender, Antworten an ihre Firmenadresse, Blindkopie an sie. Danach in der Karte: „Ist die Mail angekommen?“ und der
// Folgetermin (rueckruf_um der Karte — die Erinnerung 15 Minuten vorher läuft schon, fiaon-lead-takt.ts).
// Sperren: nur offenes Kapital-C-Angebot dieser Karte (Adresse der Karte oder Zeile „Persönliches Angebot <Ref>“ im Verlauf), Kontakt-Sperre
// (E-580), höchstens drei Sendungen je Angebot, frühestens zwei Minuten nach der letzten (Doppelklick), Bank-Satz-Wand vor dem Versand.
// ═══════════════════════════════════════════════════════════════════════════
export type OfficePruefMailErgebnis =
  | { ok: true; an: string; antwortAn: string; um: string; anzahl: number }
  | { ok: false; status: number; error: string };
const PRUEF_MAIL_MAX = 3;
const PRUEF_MAIL_ABSTAND_MIN = 2;

/**
 * E-670 (30.12.2026): `anrufliste` — derselbe Versand aus der Anrufliste des Back Office (server/lib/fiaon-anrufliste.ts prüft vorher das Recht an der
 * Aufgabe). Dort gibt es nicht zu jeder Prüfungsseite eine Karte im Raum Firmen; ohne Karte steht die Mail nur im Verlauf der Seite. Und statt
 * dreimal insgesamt geht sie zweimal am Tag: Wer am Telefon sagt „ich finde sie nicht“, bekommt sie noch einmal.
 */
const PRUEF_MAIL_LISTE_TAG = 2;
export async function officeAngebotMailSenden(firmaIdRoh: unknown, refRoh: unknown, agent: { id: number; name: string }, opt: { anrufliste?: boolean } = {}): Promise<OfficePruefMailErgebnis> {
  const ausListe = opt.anrufliste === true;
  const fehler = (status: number, error: string): OfficePruefMailErgebnis => ({ ok: false, status, error });
  const firmaId = Number(firmaIdRoh ?? 0);
  const ref = String(refRoh ?? "").trim().toUpperCase();
  const ohneKarte = ausListe && firmaId === 0;
  if (!ohneKarte && (!Number.isInteger(firmaId) || firmaId <= 0)) return fehler(404, "Firma nicht gefunden.");
  if (!/^FIAON-IA-[A-Z0-9]{4,12}$/.test(ref)) return fehler(400, "Kein gültiges Angebot gewählt.");
  const [firma] = ohneKarte ? [{ id: null, person_id: null, email: null, telefon: null }]
    : (await sqlPool`SELECT id, person_id, email, telefon FROM fiaon_firmen_leads WHERE id = ${firmaId}`) as any[];
  if (!firma) return fehler(404, "Firma nicht gefunden.");
  const { angebotLesen } = await import("./fiaon-global-angebot");
  const { istKapitalCFassung } = await import("@shared/fiaon-global-angebot-kapital");
  const z = await angebotLesen({ ref });
  if (!z || !istKapitalCFassung(z.fassung)) return fehler(404, "Dieses Angebot gibt es nicht.");
  if (String(z.status) !== "offen") return fehler(409, `Das Angebot ist ${String(z.status)} — die Prüf-Mail geht nur, solange es offen ist.`);
  const { kapitalCDatenAus } = await import("./fiaon-global-angebot-kapital-c");
  const d = kapitalCDatenAus(z);
  const heute = berlinToday();
  if (!d.gueltigBis || d.gueltigBis < heute) return fehler(409, "Das Angebot ist abgelaufen — bitte ein neues anlegen.");
  const an = String(d.kunde?.email ?? "").trim().toLowerCase();
  if (!/^[^\s@<>",]+@[^\s@<>",]+\.[A-Za-z]{2,}$/.test(an)) return fehler(400, "Am Angebot steht keine gültige E-Mail-Adresse.");
  // Gehört das Angebot zu dieser Karte? Dieselbe Adresse — oder die Zeile „Persönliches Angebot <Ref>“ im Verlauf der Karte.
  const kartenMail = String(firma.email ?? "").trim().toLowerCase();
  if (!ausListe && kartenMail !== an) {
    const [zeile] = (await sqlPool`SELECT 1 FROM fiaon_firmen_log WHERE firma_id = ${firmaId} AND art = 'global' AND notiz LIKE ${`%${ref}%`} LIMIT 1`) as any[];
    if (!zeile) return fehler(409, "Dieses Angebot gehört nicht zu dieser Karte.");
  }
  try {
    const { kontaktSperreFinden } = await import("./fiaon-kontakt-sperre");
    const ks = await kontaktSperreFinden({ firmaId: ohneKarte ? null : firmaId, personId: firma.person_id ?? (z.person_id != null ? Number(z.person_id) : null), email: an, telefon: firma.telefon ?? (d.kunde as any)?.telefon ?? null });
    if (ks) return fehler(409, `Nicht mehr kontaktieren: ${ks.satz}. Keine Mail.`);
  } catch (x) { console.error(`[FIAON-OFFICE-PRUEFMAIL] Karte ${firmaId}: Kontakt-Sperre nicht lesbar:`, x); }
  // payload liegt im Mailprotokoll als JSON-TEXT (doppelt verpackt): ->> fände dort nichts, deshalb die Suche im Text.
  const gesendet = (ausListe ? await sqlPool`
    SELECT created_at FROM fiaon_mail_log
     WHERE event = 'global_pruefmail_office' AND status = 'versandt' AND payload::text LIKE ${`%${ref}%`}
       AND (created_at AT TIME ZONE 'Europe/Berlin')::date = ${heute}::date
     ORDER BY created_at DESC` : await sqlPool`
    SELECT created_at FROM fiaon_firmen_log
     WHERE firma_id = ${firmaId} AND art = 'mail' AND ergebnis = 'pruefmail' AND notiz LIKE ${`%${ref}%`}
     ORDER BY created_at DESC`) as any[];
  if (ausListe && gesendet.length >= PRUEF_MAIL_LISTE_TAG) return fehler(429, "Die Prüfung ging heute schon zweimal hinaus. Bitte den Kunden, auch im Spam-Ordner nachzusehen.");
  if (!ausListe && gesendet.length >= PRUEF_MAIL_MAX) return fehler(429, `Die Prüf-Mail zu ${ref} ging schon ${gesendet.length}-mal raus — bitte jetzt anrufen oder per WhatsApp schicken.`);
  if (gesendet[0] && Date.now() - new Date(gesendet[0].created_at).getTime() < PRUEF_MAIL_ABSTAND_MIN * 60_000) {
    return fehler(429, "Die Prüf-Mail ist eben erst rausgegangen — bitte zwei Minuten warten, dann ggf. noch einmal.");
  }
  const { gmailBereit, neueMailSendenMitFaden } = await import("./fiaon-gmail");
  if (!gmailBereit()) return fehler(502, "Die Mail-Anbindung ist gerade nicht bereit — bitte den Link per WhatsApp schicken.");

  const { visitenkarteFuerAgent } = await import("@shared/fiaon-visitenkarte");
  const { hotlineFuer } = await import("@shared/fiaon-firma");
  const karte = visitenkarteFuerAgent(agent.id);
  const telefon = hotlineFuer(String(d.kunde?.land ?? "DE")).anzeige;
  const kunde = d.kunde as { anrede?: string; vorname?: string; nachname?: string };
  const anrede = kunde.anrede === "Herr" || kunde.anrede === "Frau" ? kunde.anrede : "";
  const rw = (d.parameter as any)?.rahmenWahl as { minUsd?: number; maxUsd?: number; gewaehltUsd?: number } | undefined;
  const rahmen = rw && Number(rw.minUsd) > 0 && Number(rw.maxUsd) > 0
    ? { vonUsd: Number(rw.minUsd), bisUsd: Number(rw.maxUsd), gewaehltUsd: Number(rw.gewaehltUsd ?? rw.minUsd) } : null;
  const link = absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(d.ref, d.gueltigBis)));
  const M = officePruefMail(
    { anrede, vorname: String(kunde.vorname ?? ""), nachname: String(kunde.nachname ?? "") },
    { ref: d.ref, link, gueltigBis: d.gueltigBis, rahmen,
      // E-669: Auf der neuen Prüfungsseite wählt der Kunde den Bundesstaat selbst — dann nennt die Mail keinen.
      bundesstaat: await (await import("./fiaon-pruef-phasen")).pruefPhasenFuer(Number(z.id)).catch(() => false) ? "" : String((d.parameter as any)?.bundesstaat ?? "") },
    { name: karte?.name ?? agent.name, rolle: karte?.rolle.de ?? null, telefon },
  );
  const { radarBankVorbehalt } = await import("@shared/fiaon-radar");
  const bank = radarBankVorbehalt(M.text);
  if (bank) return fehler(409, `Die Prüf-Mail enthält einen Bank-Satz („${bank.slice(0, 80)}“) — sie geht so nicht hinaus. Bitte Justin melden.`);
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const { freitextRendern } = await import("../mail/motor");
  const { GLOBAL_ROLLEN } = await import("@shared/fiaon-global");
  const r = freitextRendern({
    betreff: M.betreff, text: M.text, absender: "welcome",
    baustein: {
      betreff: M.betreff, preheader: M.preheader, titel: M.titel, persoenlich: true,
      bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
      absaetze: M.absaetze.map(esc), daten: M.daten.map((x) => ({ label: esc(x.label), wert: esc(x.wert) })),
      knopf: { text: M.knopf, url: link }, fussnote: esc(M.fussnote),
      signaturText: M.signaturText,
      // Der persönliche Gruß mit Namen und Rolle der Gesprächsperson (HTML direkt hinter den Absätzen, wie Maras Karte).
      signatur: `<p style="margin:20px 0 24px;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#1f2937;">Herzliche Grüße<br><b>${esc(karte?.name ?? agent.name)}</b><br><span style="font-size:14px;color:#6b7280;">${karte?.rolle.de ? `${esc(karte.rolle.de)} · ` : ""}FIAON Global</span></p>`,
    },
  });
  const antwortAdresse = karte?.email && /^[a-z0-9._%+-]+@fiaon\.com$/i.test(karte.email) ? karte.email.toLowerCase() : "welcome@fiaon.com";
  const vonName = `${karte?.name ?? agent.name} · FIAON Global`;
  let gmailId = "";
  try {
    const erg = await neueMailSendenMitFaden("welcome@fiaon.com", {
      vonName, an, betreff: M.betreff, text: M.text, html: r.html,
      antwortAn: { email: antwortAdresse, name: karte?.name ?? agent.name },
      blindKopie: antwortAdresse !== "welcome@fiaon.com" ? antwortAdresse : null,
    });
    gmailId = erg.id;
  } catch (x) {
    console.error(`[FIAON-OFFICE-PRUEFMAIL] ${d.ref}: Versand:`, x);
    return fehler(502, "Die Prüf-Mail ging NICHT raus — bitte noch einmal versuchen oder den Link per WhatsApp schicken.");
  }
  const um = new Date().toISOString();
  const zeile = `Prüf-Mail ${d.ref} an ${an} gesendet („${M.betreff}“, Absender ${vonName}, Antworten an ${antwortAdresse}).`;
  if (!ohneKarte) await sqlPool`
    INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
    VALUES (${firmaId}, ${agent.id}, ${agent.name}, 'mail', 'pruefmail', ${zeile})`.catch((x) => console.error(`[FIAON-OFFICE-PRUEFMAIL] Karte ${firmaId}: Verlauf:`, x));
  // Aus der Anrufliste bleibt der Lead beim Vertrieb (kein stiller Wechsel der Zuständigkeit).
  if (!ohneKarte) await sqlPool`UPDATE fiaon_firmen_leads SET updated_at = NOW(), letzter_kontakt = NOW(), zustaendig_agent_id = COALESCE(zustaendig_agent_id, ${ausListe ? null : agent.id}::int) WHERE id = ${firmaId}`
    .catch((x) => console.error(`[FIAON-OFFICE-PRUEFMAIL] Karte ${firmaId}: Stand:`, x));
  await verlaufAngebot(Number(z.id), officeAngebotWer(agent.name), `Prüf-Mail an ${an} gesendet (E-597, Office, ${agent.name}).`, { ...(ohneKarte ? {} : { firmaId }), agentId: agent.id }).catch(() => {});
  try {
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({
      event: "global_pruefmail_office", personId: z.person_id != null ? Number(z.person_id) : null, empfaenger: an, status: "versandt",
      ausgeloestVon: agent.name, ausgeloestAgentId: agent.id, payload: { versandweg: "google", postfach: "welcome@fiaon.com", angebot: d.ref, firma_id: ohneKarte ? null : firmaId, gmail_id: gmailId },
    });
  } catch (x) { console.error(`[FIAON-OFFICE-PRUEFMAIL] ${d.ref}: Mailprotokoll:`, x); }
  return { ok: true, an, antwortAn: antwortAdresse, um, anzahl: gesendet.length + 1 };
}

/** E-597: der Folgetermin nach der Prüf-Mail (Flo im Meeting: „direkt einen Folgetermin ausmachen“) — der Rückruf der Karte. */
export async function officeAngebotFolgetermin(firmaIdRoh: unknown, tagRoh: unknown, zeitRoh: unknown, agent: { id: number; name: string }):
  Promise<{ ok: true; satz: string; rueckrufUm: string; mail?: { an: string; um: string; anzahl: number; antwortAn: string } | null } | { ok: false; status: number; error: string }> {
  const firmaId = Number(firmaIdRoh);
  if (!Number.isInteger(firmaId) || firmaId <= 0) return { ok: false, status: 404, error: "Firma nicht gefunden." };
  const { rueckrufLesen, rueckrufSatz } = await import("@shared/fiaon-lead-takt");
  const rr = rueckrufLesen(tagRoh, zeitRoh, berlinToday());
  if (rr.fehler) return { ok: false, status: 400, error: rr.fehler };
  if (!rr.tag || !rr.zeit) return { ok: false, status: 400, error: "Bitte Tag und Uhrzeit für den Folgetermin wählen." };
  const satz = `Folgetermin nach der Prüf-Mail — ${rueckrufSatz(rr.tag, rr.zeit)}`;
  const zeilen = (await sqlPool.unsafe(`
    UPDATE fiaon_firmen_leads SET
      status = CASE WHEN status IN ('neu','in_arbeit','wiedervorlage') THEN 'wiedervorlage' ELSE status END,
      wiedervorlage = $2::date,
      rueckruf_um = (($2::date + $3::time) AT TIME ZONE 'Europe/Berlin'),
      rueckruf_erinnert_am = NULL,
      zustaendig_agent_id = COALESCE(zustaendig_agent_id, $4),
      updated_at = NOW()
    WHERE id = $1
    RETURNING rueckruf_um`, [firmaId, rr.tag, rr.zeit, agent.id])) as any[];
  if (!zeilen.length) return { ok: false, status: 404, error: "Firma nicht gefunden." };
  // E-611: Stand vorher ein Rückruf von Justins Anrufseite da, gehört der neue wieder der zuständigen Person — sonst ginge die
  // Erinnerung an ihn. Eigener Schritt: Er darf den Folgetermin nie aufhalten.
  await sqlPool`UPDATE fiaon_firmen_leads SET rueckruf_agent_id = NULL WHERE id = ${firmaId} AND rueckruf_agent_id IS NOT NULL`.catch(() => {});
  await sqlPool`
    INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
    VALUES (${firmaId}, ${agent.id}, ${agent.name}, 'notiz', 'folgetermin', ${satz})`.catch((x) => console.error(`[FIAON-OFFICE-PRUEFMAIL] Karte ${firmaId}: Folgetermin-Verlauf:`, x));
  const mail = await pruefMailNachziehen(firmaId, agent);
  return { ok: true, satz: mail ? `${satz}. ${mail.satz}` : satz, rueckrufUm: new Date(zeilen[0].rueckruf_um).toISOString(), mail: mail?.erg ?? null };
}

/**
 * E-669 (30.12.2026): „Folgetermin nach der Prüf-Mail“ eingetragen, die Prüf-Mail aber nie gesendet? Dann geht sie jetzt von selbst hinaus.
 * Am 30.12. warteten fünf Kunden auf eine am Telefon zugesagte Mail, die niemand abgeschickt hatte. null = nichts nachzuziehen. Wirft nie.
 */
async function pruefMailNachziehen(firmaId: number, agent: { id: number; name: string }): Promise<{ satz: string; erg: { an: string; um: string; anzahl: number; antwortAn: string } | null } | null> {
  try {
    const [seite] = (await sqlPool`
      SELECT SUBSTRING(notiz FROM 'FIAON-IA-[A-Z0-9]{4,12}') AS ref FROM fiaon_firmen_log
       WHERE firma_id = ${firmaId} AND art = 'global' AND ergebnis = 'angebot' AND notiz LIKE 'Persönliches Angebot FIAON-IA-%' AND created_at > NOW() - INTERVAL '3 days'
       ORDER BY created_at DESC LIMIT 1`) as any[];
    const ref = String(seite?.ref ?? "");
    if (!ref) return null;
    const [schon] = (await sqlPool`
      SELECT 1 AS ja FROM fiaon_global_angebote g JOIN fiaon_mail_log m ON LOWER(TRIM(m.empfaenger)) = LOWER(TRIM(CASE WHEN jsonb_typeof(g.kunde) = 'object' THEN g.kunde->>'email' END))
       WHERE g.angebot_ref = ${ref} AND m.event IN ('global_pruefmail_office', 'global_lead_pruefmail') AND m.status = 'versandt' AND m.created_at > g.created_at LIMIT 1`) as any[];
    if (schon) return null;
    const r = await officeAngebotMailSenden(firmaId, ref, agent);
    return r.ok ? { satz: `Die Prüf-Mail an ${r.an} ging eben automatisch mit`, erg: { an: r.an, um: r.um, anzahl: r.anzahl, antwortAn: r.antwortAn } }
      : { satz: `Achtung, die Prüf-Mail ist noch NICHT raus: ${r.error}`, erg: null };
  } catch (e) { console.error(`[FIAON-OFFICE-PRUEFMAIL] Karte ${firmaId}: Nachziehen:`, e); return null; }
}
