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
  officeAngebotKopie, officeAngebotMeldung, type OfficeAngebotKopie, type OfficeAngebotFeld,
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
    await sqlPool`UPDATE fiaon_firmen_leads SET updated_at = NOW(), zustaendig_agent_id = COALESCE(zustaendig_agent_id, ${agent.id}) WHERE id = ${firmaId}`
      .catch((x) => console.error(`[FIAON-OFFICE-ANGEBOT] Karte ${firmaId}: Stand:`, x));
    const m = officeAngebotMeldung(e, { ref: erg.ref, gueltigBis, firmaId }, agent.name, est.kursUsdJeEur);
    void verkaufMeldungMailen(m.titel, m.text).catch((x) => console.error(`[FIAON-OFFICE-ANGEBOT] ${erg.ref}: Meldung an Justin:`, x));
    return {
      ok: true, neu: true, ref: erg.ref, link: erg.link, gueltigBis,
      hinweis: `Angebot ${erg.ref} ist angelegt — gültig bis ${tagDe(gueltigBis)}. Es ging keine Mail an den Kunden: Schick ihm den Link. Unterschreibt er, prüft Justin und nimmt an.`,
      kopie: officeAngebotKopie(e, { ref: erg.ref, link: erg.link, gueltigBis }, agent.name),
    };
  } finally {
    laeuft.delete(e.email);
  }
}
