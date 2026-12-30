// ═══════════════════════════════════════════════════════════════════════════
// E-662 (29.12.2026): DIE GEFÜHRTE PRÜFUNG — Server: Schalter, echte Prüfungen je Phase, „Ich habe schon eine US-Gesellschaft“
//
// Schalter: fiaon_settings.pruefung_phasen_an (Vorgabe AUS). Aus = jede Seite wie vorher. Zusätzlich je Aufruf ?phasen=1 NUR für die
// Leitung (Vorschau ohne Speichern).
// POST /global/angebot/:token/pruef-phase { phase, … } prüft in diesem Moment wirklich: Anschrift gegen den Kartendienst (Photon, derselbe
// Weg wie die Adressvorschläge), E-Mail-Domäne im DNS, Namensregeln des US-Registers, Rahmen und Laufzeit gegen das Angebot, Vollständigkeit
// des Vertrags. Was nicht bestätigt ist, kommt als „persoenlich“ zurück — nie als Haken.
// Es wird hier NICHTS unterschrieben: Das bleibt /annehmen (E-540, unsere Annahme schließt den Vertrag).
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { angebotLesen, angebotStatusAus, verlaufAngebot, type AngebotZeile, type AnnahmeKontext } from "./fiaon-global-angebot";
import {
  gebremst, ZU_VIEL, kapitalCZeileFuerToken, kapitalCDatenAus, kapitalCKundenSicht, 
} from "./fiaon-global-angebot-kapital-c";
import { kapitalCHeuteCents, kapitalCTeil1TitelFuer, kapitalCAngabenFehlen, kapitalCPflichtFehlen, kapitalCLaufzeitGueltig, kapitalCPlan, kapitalCEur, kapitalCEurCent, kapitalCUsd, type KapitalCParameter } from "@shared/fiaon-global-angebot-kapital-c";
import {
  PRUEF_PHASEN_AB, PRUEF_PHASEN_AUCH, PRUEF_PHASEN_SCHALTER, PRUEF_TEXTE, phasenGilt, anschriftGefunden, bestandPruefen, ergebnisBestand, ergebnisGesamt, ergebnisNeu, ergebnisPerson, istMobilnummer, mobilNummer, namenPruefen, rueckrufZeiten,
  leistungenPruefen, leistungenText, pruefStaat, vorhabenKurz, vorhabenPruefen, vorhabenText, zahlenPruefen, type PruefDaten, type PruefErgebnis,
} from "@shared/fiaon-pruef-phasen";
import { nummerE164, nummerGleich, telefonMaske, telefonText } from "@shared/fiaon-angaben-aendern";
import { istFeiertag } from "@shared/fiaon-feiertage";
import { pruefDatenDerZeile, pruefDatenSetzen } from "./fiaon-pruef-daten";

type Antwort = { status: number; body: Record<string, unknown> };
const nein = (status: number, error: string, extra: Record<string, unknown> = {}): Antwort => ({ status, body: { ok: false, error, ...extra } });

let schalterStand: { bis: number; an: boolean; ab: string; auch: string } | null = null;
async function phasenStand() {
  if (schalterStand && schalterStand.bis > Date.now()) return schalterStand;
  const z = (await sqlPool`SELECT key, value FROM fiaon_settings WHERE key IN (${PRUEF_PHASEN_SCHALTER}, ${PRUEF_PHASEN_AB}, ${PRUEF_PHASEN_AUCH})`.catch(() => [])) as any[];
  const wert = (k: string) => String(z.find((r) => r.key === k)?.value ?? "").trim();
  return (schalterStand = { bis: Date.now() + 20_000, an: ["1", "an", "true", "ja"].includes(wert(PRUEF_PHASEN_SCHALTER).toLowerCase()), ab: wert(PRUEF_PHASEN_AB), auch: wert(PRUEF_PHASEN_AUCH) });
}
export async function pruefPhasenAn(): Promise<boolean> { return (await phasenStand()).an; }
/** Gilt der neue Weg für genau diese Seite? Ohne gemerkte Nummer (Schalter von Hand gesetzt) für keine alte und keine neue — sicher statt überraschend. */
export async function pruefPhasenFuer(id: number): Promise<boolean> { return phasenGilt(Number(id), await phasenStand()); }
export async function pruefPhasenSchalten(an: boolean): Promise<boolean> {
  if (an) await sqlPool`
    INSERT INTO fiaon_settings (key, value, updated_at) SELECT ${PRUEF_PHASEN_AB}, COALESCE(MAX(id), 0)::text, NOW() FROM fiaon_global_angebote
    ON CONFLICT (key) DO NOTHING`;
  await sqlPool`
    INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${PRUEF_PHASEN_SCHALTER}, ${an ? "1" : "0"}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
  schalterStand = null;
  return pruefPhasenAn();
}
/**
 * E-669: Die Leitung stellt einzelne ältere Seiten auf den neuen Weg um (Justin 30.12.2026: „alle, die ihr Angebot noch nicht geöffnet haben“).
 * Nur offene Seiten, zu denen der Weg passt; schon umgestellte bleiben. Antwort: was dazukam und was nicht ging.
 */
export async function pruefPhasenAuch(ids: number[], wer: string): Promise<{ dazu: number[]; nicht: { id: number; grund: string }[]; alle: number[] }> {
  const alt = (await phasenStand()).auch.split(",").map((x) => Number(x.trim())).filter((n) => Number.isInteger(n) && n > 0);
  const dazu: number[] = []; const nicht: { id: number; grund: string }[] = [];
  for (const id of Array.from(new Set(ids))) {
    const z = Number.isInteger(id) && id > 0 ? await angebotLesen({ id }) : null;
    if (!z) { nicht.push({ id, grund: "gibt es nicht" }); continue; }
    if (alt.includes(id)) { nicht.push({ id, grund: "schon umgestellt" }); continue; }
    if (angebotStatusAus(z) !== "offen") { nicht.push({ id, grund: `Stand ${angebotStatusAus(z)}` }); continue; }
    if (!pruefPhasenPasst(kapitalCDatenAus(z).parameter, z.parameter)) { nicht.push({ id, grund: "der neue Weg passt nicht zu dieser Seite" }); continue; }
    dazu.push(id);
  }
  const alle = Array.from(new Set([...alt, ...dazu])).sort((a, b) => a - b);
  if (dazu.length) {
    await sqlPool`
      INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${PRUEF_PHASEN_AUCH}, ${alle.join(",")}, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
    schalterStand = null;
    for (const id of dazu) await verlaufAngebot(id, wer, "Auf die geführte Prüfung in Schritten umgestellt (derselbe Link)");
  }
  return { dazu, nicht, alle };
}
/** Für welche Seiten gibt es die Führung? Fassung C mit Prüfvorbehalt, Unternehmer, Angaben vom Kunden — und ohne den Zwei-Stufen-Weg E-550. */
export function pruefPhasenPasst(par: KapitalCParameter, rohParameter: unknown): boolean {
  // Hat die Leitung die bestehende Gesellschaft selbst angelegt, bleibt die dafür freigegebene Seite, wie sie ist (E-660).
  const vonLeitung = !!par.bestand && !((typeof rohParameter === "string" ? JSON.parse(rohParameter) : rohParameter ?? {}) as Roh).vorBestand; // vorBestand steht nur in der Zeile, der Parameter-Filter kennt es nicht
  return par.pruefVorbehalt === true && par.unternehmer === true && par.datenVomKunden === true && par.pruefAnfrage !== true && !vonLeitung;
}

export async function anschriftPruefen(k: { strasse: string; plz: string; ort: string }): Promise<boolean> {
  const { adressVorschlaege } = await import("./fiaon-adresse");
  for (const frage of [`${k.strasse}, ${k.plz} ${k.ort}`, `${k.strasse} ${k.ort}`]) {
    const r = await adressVorschlaege(frage).catch(() => null);
    if (r?.ok && anschriftGefunden(k, r.vorschlaege)) return true;
  }
  return false;
}
export async function mailErreichbar(email: string): Promise<boolean> {
  const domain = String(email ?? "").split("@")[1]?.trim().toLowerCase();
  if (!domain) return false;
  const { mailDomain } = await import("./fiaon-mx");
  const e = await mailDomain(domain).catch(() => "unklar" as const);
  return e === "mx" || e === "a";
}
export const hoechstens = <T,>(p: Promise<T>, ms: number, sonst: T): Promise<T> => new Promise((ja) => {
  const z = setTimeout(() => ja(sonst), ms);
  p.then((x) => { clearTimeout(z); ja(x); }, () => { clearTimeout(z); ja(sonst); });
});

/** Der Preis für die Übernahme einer bestehenden Gesellschaft (E-660, wie bei den bisherigen Seiten dieser Art). */
export const PRUEF_BESTAND_CENTS = 209_900;
type Roh = Record<string, any>;
const roh = (z: AngebotZeile): Roh => { const p = (z as any).parameter; if (typeof p === "string") { try { return JSON.parse(p); } catch { return {}; } } return { ...(p ?? {}) }; };

/**
 * Neue Gesellschaft oder bestehende — die Wahl des Kunden steht im Angebot (Vertrag, Preis und Fingerabdruck folgen ihr). Bestehend: die
 * Vorgaben der Seiten mit bestehender Gesellschaft (E-506, E-583, E-660). `vorBestand` merkt sich die Werte für den Weg zurück.
 * Eine Seite, die die Leitung selbst mit bestehender Gesellschaft angelegt hat (ohne `vorBestand`), wird hier nie umgestellt.
 */
export function parameterMitGesellschaft(p: Roh, wahl: { name: string; bundesstaat: string; eingetragenAm: string } | null): Roh | null {
  if (wahl) {
    if (p.bestand && !p.vorBestand) return null;
    const vor = p.vorBestand ?? { gruendungCents: p.gruendungCents, fastTrackCents: p.fastTrackCents, fastTrackWahl: p.fastTrackWahl === true, bundesstaat: p.bundesstaat, dueDiligence: p.dueDiligence === true, erfolgBeiAuszahlung: p.erfolgBeiAuszahlung === true };
    const { erfolgBeiAuszahlung: _weg, ...rest } = p;
    return {
      ...rest, vorBestand: vor, gruendungCents: PRUEF_BESTAND_CENTS, fastTrackCents: 0, fastTrackWahl: false, bundesstaat: wahl.bundesstaat, dueDiligence: true,
      bestand: { name: wahl.name, bundesstaat: wahl.bundesstaat, eingetragenAm: wahl.eingetragenAm, registerNr: "", registerStatus: "", registerStand: "", daten: [], gut: [],
        ordnung: ["das Operating Agreement in der Fassung, die Bank und Finanzierung brauchen", "die Unterlagen zu Steuernummer (EIN), Register und bisherigen US-Meldungen", "Registered Agent, US-Geschäftsadresse und US-Telefonnummer aus einer Hand"],
        erfolgBei: "buergschaft" },
    };
  }
  if (!p.bestand || !p.vorBestand) return null;
  const { bestand: _b, vorBestand: v, dueDiligence: _d, ...rest } = p;
  return { ...rest, gruendungCents: v.gruendungCents, fastTrackCents: v.fastTrackCents, fastTrackWahl: v.fastTrackWahl === true, bundesstaat: v.bundesstaat,
    ...(v.dueDiligence ? { dueDiligence: true } : {}), ...(v.erfolgBeiAuszahlung ? { erfolgBeiAuszahlung: true } : {}) };
}

// ── E-665: Handynummer, Vorhaben, Zahlen, Rückruf ───────────────────────────
const landVon = (x: unknown): "DE" | "AT" | "CH" => (x === "AT" || x === "CH" ? x : "DE");
/** Was die Seite über Handy, Vorhaben und Zahlen wissen darf: die Nummer nur maskiert, die eigenen Antworten zum Weitermachen. */
export function phasenDatenSicht(telefon: string, land: unknown, p: PruefDaten | null) {
  const nr = p?.handy?.nummer ?? mobilNummer(telefon, landVon(land));
  return { handy: { maske: nr && istMobilnummer(nr) ? telefonMaske(nr) : null, bestaetigt: !!p?.handy?.bestaetigtAm, offen: !!p?.handy?.offen }, vorhaben: p?.vorhaben ?? null, zahlen: p?.zahlen ?? null, leistungen: p?.leistungen ?? null };
}
const berlinMinuten = (): number => { const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()); const n = (k: string) => Number(t.find((x) => x.type === k)?.value ?? 0); return n("hour") * 60 + n("minute"); };
export const rueckrufAuswahl = (land: unknown) => rueckrufZeiten(berlinToday(), berlinMinuten(), (iso) => istFeiertag(landVon(land), iso) || istFeiertag("DE", iso));

/** Nach dem Start: die Wunschzeit für den Anruf — an die Prüfung und als Aufgabe an die Person, die anruft. */
async function rueckrufMerken(z: AngebotZeile, body: any): Promise<Antwort> {
  const d = kapitalCDatenAus(z);
  const w = rueckrufAuswahl(d.kunde.land).find((x) => x.wert === String(body?.wann ?? ""));
  if (!w) return nein(400, "Diese Zeit ist gerade vergeben. Bitte wählen Sie eine andere.", { code: "ZEIT", zeiten: rueckrufAuswahl(d.kunde.land) });
  if (!(await pruefDatenSetzen(Number(z.id), { rueckruf: { wann: w.wert, text: w.text, am: new Date().toISOString() } }, ["eingereicht"]))) return nein(409, PRUEF_TEXTE.allgemein);
  const name = `${d.kunde.vorname} ${d.kunde.nachname}`.trim() || d.ref; const nr = pruefDatenDerZeile(z)?.handy?.nummer ?? d.kunde.telefon;
  const titel = `Rückruf gewünscht: ${name}, ${w.text} (${d.ref})`; const faellig = w.wert.slice(0, 10); const schluessel = `global:${d.ref}:rueckruf`;
  try {
    const { globalKalenderPerson } = await import("./fiaon-lead-weg");
    const kp = await globalKalenderPerson(sqlPool).catch(() => null);
    const agentId = kp?.person && kp.modus !== "justin" ? Number(kp.person.id) : null;
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    const text = [`${name} hat die Prüfung ${d.ref} gestartet und möchte ${w.text} angerufen werden.`, `Telefon: ${telefonText(nr) || nr}`, ...(await import("./fiaon-pruef-daten")).pruefDatenText(z)].join("\n");
    await auftragFuerKunden({ personId: z.person_id != null ? Number(z.person_id) : null, ref: null, titel, text, faelligAm: faellig, dringend: true, schluessel, bereich: "konten", quelle: "global", autorName: "FIAON Global", ...(agentId ? { agentId } : { anBetreiber: true }) });
    // Wählt der Kunde eine andere Zeit, zieht dieselbe Aufgabe mit.
    await sqlPool`UPDATE fiaon_betreiber_todos SET titel = ${titel}, faellig_am = ${faellig}::date, updated_at = NOW() WHERE schluessel = ${schluessel} AND status <> 'erledigt'`;
  } catch (e) { console.error(`[PRUEF-DATEN] ${d.ref}: Rückruf-Aufgabe:`, e); }
  await verlaufAngebot(Number(z.id), "Kunde (Prüfungsseite)", `Wunschzeit für den Rückruf: ${w.text}`);
  return { status: 200, body: { ok: true, text: w.text } };
}

/** Die Handynummer: Code senden, Code prüfen oder ohne Code weiter. Wirft nie; ein Ausfall hält den Kunden nicht auf. */
/** Die gültige Nummer gehört auch zum Kunden des Angebots, sonst ruft das Team eine alte an. Aus „0176 …“ wird „+49 176 …“: Mit einem anderen Wohnsitz wählte das Telefon sonst die falsche Landesvorwahl. */
async function telefonAmKunden(id: number, ref: string, bisher: unknown, nummer: string): Promise<void> {
  if (!/^\+\d{8,15}$/.test(nummer) || String(bisher ?? "").trim() === nummer) return;
  await sqlPool`UPDATE fiaon_global_angebote SET kunde = jsonb_set(CASE WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb ELSE COALESCE(kunde, '{}'::jsonb) END, '{telefon}', to_jsonb(${nummer}::text), true), updated_at = NOW() WHERE id = ${id} AND status = 'offen'`
    .catch((e) => console.error(`[PRUEF-DATEN] ${ref}: Nummer am Kunden:`, e));
}
async function handyPhase(z: AngebotZeile, body: any, kontext: AnnahmeKontext): Promise<Antwort> {
  const id = Number(z.id); const d = kapitalCDatenAus(z); const alt = pruefDatenDerZeile(z)?.handy ?? null;
  if (body.phase === "handy-code") {
    const nr = String(body?.nummer ?? "").trim() ? mobilNummer(String(body.nummer).slice(0, 40), landVon(d.kunde.land)) : mobilNummer(alt?.nummer ?? d.kunde.telefon, landVon(d.kunde.land));
    const S = await import("./fiaon-sms-code");
    if (!nr) return nein(400, S.SMS_TEXTE.nummer, { code: "NUMMER", feld: "handy", ohneMoeglich: true });
    if (alt?.bestaetigtAm && nummerGleich(alt.nummer, nr)) return { status: 200, body: { ok: true, bestaetigt: true, maske: telefonMaske(nr) } };
    const r = await S.smsCodeSenden({ nummer: nr, ip: kontext.ip, schluessel: d.ref });
    if (!r.ok && r.art !== "ausfall") return nein(r.art === "bremse" ? 429 : 400, r.error, { code: r.art.toUpperCase(), feld: "handy", ohneMoeglich: r.art === "bremse" });
    if (!(await pruefDatenSetzen(id, { handy: { nummer: nr, bestaetigtAm: null, offen: r.ok ? "gesendet" : "ausfall" } }))) return nein(409, PRUEF_TEXTE.allgemein);
    return { status: 200, body: { ok: true, maske: telefonMaske(nr), ...(r.ok ? {} : { ausfall: true }) } };
  }
  if (body.phase === "handy-ohne") {
    // Eine eben getippte Nummer (auch Festnetz oder ein anderes Land) geht vor: Darunter ruft das Team an.
    const l = landVon(d.kunde.land); const getippt = String(body?.nummer ?? "").trim().slice(0, 40);
    const nr = (getippt ? mobilNummer(getippt, l) ?? nummerE164(getippt, l) : null) ?? alt?.nummer ?? mobilNummer(d.kunde.telefon, l) ?? nummerE164(d.kunde.telefon, l) ?? d.kunde.telefon;
    if (!alt?.bestaetigtAm) {
      await pruefDatenSetzen(id, { handy: { nummer: nr, bestaetigtAm: null, offen: alt?.offen === "ausfall" ? "ausfall" : "ohne Code weiter" } });
      await telefonAmKunden(id, d.ref, d.kunde.telefon, nr);
    }
    return { status: 200, body: { ok: true } };
  }
  if (!alt) return nein(409, "Bitte fordern Sie zuerst einen Code an.", { code: "OHNE" });
  const S = await import("./fiaon-sms-code");
  const r = await S.smsCodePruefen({ nummer: alt.nummer, code: body?.code, ip: kontext.ip });
  if (!r.ok) return nein(r.art === "bremse" ? 429 : 400, r.error, { code: r.art.toUpperCase(), feld: "code", ohneMoeglich: r.art !== "falsch" });
  await pruefDatenSetzen(id, { handy: { nummer: alt.nummer, bestaetigtAm: new Date().toISOString() } });
  await telefonAmKunden(id, d.ref, d.kunde.telefon, alt.nummer);
  await verlaufAngebot(id, "Kunde (Prüfungsseite)", "Handynummer per SMS-Code bestätigt", { ip: kontext.ip });
  return { status: 200, body: { ok: true, bestaetigt: true, maske: telefonMaske(alt.nummer) } };
}

/** E-672: Jede bestandene Phase merkt der Server selbst — auch wenn die Seite gleich danach geschlossen wird, geht es genau dort weiter. */
export async function pruefPhase(token: string, body: any, kontext: AnnahmeKontext): Promise<Antwort> {
  const a = await phasePruefen(token, body, kontext);
  if (a.status === 200 && a.body.ok && !kontext.leitung) {
    const S = await import("./fiaon-pruef-stand"), phase = String(body?.phase ?? ""), schonBestaetigt = phase === "handy-code" && a.body.bestaetigt === true;
    const sicht = a.body.sicht as { phasen?: { handy?: { bestaetigt: boolean } } } | undefined;
    await S.standPhaseFertig(token, schonBestaetigt ? "handy-pruefen" : phase, body, !!sicht?.phasen?.handy?.bestaetigt);
  }
  return a;
}
async function phasePruefen(token: string, body: any, kontext: AnnahmeKontext): Promise<Antwort> {
  if (gebremst(`phase-ip:${kontext.ip}`, 60, 15 * 60_000)) return nein(429, ZU_VIEL);
  const l = await kapitalCZeileFuerToken(token);
  if ("fehler" in l) return l.fehler;
  let z = l.z;
  if (body?.phase === "rueckruf" && !kontext.leitung && angebotStatusAus(z) === "eingereicht") return rueckrufMerken(z, body);
  if (angebotStatusAus(z) !== "offen") return nein(409, "Ihre Prüfung ist schon gestartet. Bitte laden Sie die Seite neu.", { code: "NICHT_OFFEN" });
  if (kontext.leitung) return nein(403, "Vorschau der Leitung: Hier wird nichts gespeichert.", { code: "VORSCHAU" });
  if (String(body?.falle ?? "").trim()) return nein(400, "Bitte laden Sie die Seite neu.");
  let d = kapitalCDatenAus(z);
  if (!pruefPhasenPasst(d.parameter, z.parameter) || !(await pruefPhasenFuer(z.id))) return nein(409, "Bitte laden Sie die Seite neu.", { code: "NICHT_VORGESEHEN" });
  const heute = berlinToday();
  const fertig = async (ergebnis: PruefErgebnis, sicht = false): Promise<Antwort> => ({
    status: 200, body: { ok: true, ergebnis, ...(sicht ? { sicht: (await kapitalCKundenSicht(token, z)).body } : {}) },
  });

  if (body?.phase === "person") {
    if (kapitalCAngabenFehlen(d)) return nein(409, "Bitte tragen Sie zuerst Ihre Angaben ein.", { code: "ANGABEN" });
    // Diese Prüfung ist ein Geschäft unter Unternehmern: Der Vertrag, den der Kunde am Ende liest und unterschreibt, sagt es offen (Ziffer 10).
    if ((d.parameter as Roh).ohneWiderruf !== true) {
      const [frei] = (await sqlPool`
        UPDATE fiaon_global_angebote SET parameter = ${sqlPool.json({ ...roh(z), ohneWiderruf: true } as any)}, updated_at = NOW()
         WHERE id = ${z.id} AND status = 'offen' AND gueltig_bis >= ${heute}::date AND updated_at::text = ${String(z.updated_at_txt)}
         RETURNING id`) as any[];
      if (!frei) return nein(409, "Bitte laden Sie die Seite neu und versuchen Sie es noch einmal.", { code: "GEAENDERT" });
      await verlaufAngebot(Number(z.id), "Kunde (Prüfungsseite)", "Prüfung begonnen: Vertragsfassung unter Unternehmern, ohne Widerrufsrecht", { ip: kontext.ip });
      z = (await angebotLesen({ id: Number(z.id) })) ?? z;
      d = kapitalCDatenAus(z);
    }
    const [anschrift, mail] = await Promise.all([
      hoechstens(anschriftPruefen(d.kunde), 5000, false), hoechstens(mailErreichbar(d.kunde.email), 4000, false),
    ]);
    return fertig(ergebnisPerson({ land: d.kunde.land, anschrift, mail }), true);
  }

  if (["handy-code", "handy-pruefen", "handy-ohne"].includes(String(body?.phase))) {
    const a = await handyPhase(z, body, kontext);
    if (!a.body.bestaetigt) return a;
    // Mit einer neuen Nummer ändert sich der Kunde des Angebots: Die Seite bekommt den neuen Stand gleich mit.
    z = (await angebotLesen({ id: Number(z.id) })) ?? z;
    return { ...a, body: { ...a.body, sicht: (await kapitalCKundenSicht(token, z)).body } };
  }
  if (body?.phase === "vorhaben") {
    const v = vorhabenPruefen(body);
    if (!v.ok) return nein(400, v.error, { code: "VORHABEN", feld: v.feld });
    if (!(await pruefDatenSetzen(Number(z.id), { vorhaben: v.wert }))) return nein(409, PRUEF_TEXTE.allgemein);
    await verlaufAngebot(Number(z.id), "Kunde (Prüfungsseite)", `Vorhaben angegeben: ${vorhabenText(v.wert)}`);
    return { status: 200, body: { ok: true } };
  }
  if (body?.phase === "zahlen") {
    const v = zahlenPruefen(body);
    if (!v.ok) return nein(400, v.error, { code: "ZAHLEN", feld: v.feld });
    if (!(await pruefDatenSetzen(Number(z.id), { zahlen: v.wert }))) return nein(409, PRUEF_TEXTE.allgemein);
    // Im Verlauf nur, DASS Zahlen da sind — die Werte stehen in der Prüfung und in der Mail an uns.
    await verlaufAngebot(Number(z.id), "Kunde (Prüfungsseite)", `Zahlen angegeben (Umsatz, Einkommen, Kredite${v.wert.kredite ? ": ja" : ": keine"})`);
    return { status: 200, body: { ok: true } };
  }

  if (body?.phase === "leistungen") {
    const leistungen = leistungenPruefen(body);
    if (!(await pruefDatenSetzen(Number(z.id), { leistungen }))) return nein(409, PRUEF_TEXTE.allgemein);
    await verlaufAngebot(Number(z.id), "Kunde (Prüfungsseite)", `Gewünscht: ${leistungenText(leistungen)}`);
    return { status: 200, body: { ok: true } };
  }

  if (body?.phase === "gesellschaft") {
    const mitBestand = body?.art === "bestand";
    let ergebnis: PruefErgebnis; let neuPar: Roh | null = null; let vermerk = "";
    if (mitBestand) {
      const b = bestandPruefen(body?.bestand, heute);
      if (!b.ok) return nein(400, b.error, { code: "BESTAND", feld: b.feld });
      ergebnis = ergebnisBestand({ name: b.wahl.name, staat: b.wahl.bundesstaat, monate: b.monate });
      neuPar = parameterMitGesellschaft(roh(z), b.wahl);
      vermerk = `Bestehende US-Gesellschaft gewählt: ${b.wahl.name}, ${b.wahl.bundesstaat}, eingetragen ${b.wahl.eingetragenAm.slice(0, 7)} (Angabe des Kunden, Registerauszug noch ziehen); erste Zahlung ${kapitalCEur(PRUEF_BESTAND_CENTS)}`;
    } else {
      const n = namenPruefen(body?.llc);
      if (!n.ok) return nein(400, n.error, { code: "LLC", feld: n.feld });
      neuPar = parameterMitGesellschaft(roh(z), null);
      vermerk = neuPar ? "Neue US-Gesellschaft gewählt (vorher: bestehende)" : "";
      // E-669: Der Kunde wählt den Bundesstaat selbst; er steht im Vertrag (Ziffer 2), Preis und Betreuung bleiben gleich.
      const staatRoh = String(body?.bundesstaat ?? "").trim(); const staat = staatRoh ? pruefStaat(staatRoh) : null;
      if (staatRoh && !staat) return nein(400, "Bitte wählen Sie einen der drei Bundesstaaten.", { code: "STAAT", feld: "staat" });
      const bisher = String(neuPar?.bundesstaat ?? d.parameter.bundesstaat);
      if (staat && staat.name !== bisher) { neuPar = { ...(neuPar ?? roh(z)), bundesstaat: staat.name }; vermerk = [vermerk, `Bundesstaat gewählt: ${staat.name} (vorher ${bisher})`].filter(Boolean).join("; "); }
      ergebnis = ergebnisNeu({ name: n.name, staat: String(neuPar?.bundesstaat ?? d.parameter.bundesstaat), ausweich: n.ausweich });
    }
    if (neuPar) {
      const [frei] = (await sqlPool`
        UPDATE fiaon_global_angebote SET parameter = ${sqlPool.json(neuPar as any)}, updated_at = NOW()
         WHERE id = ${z.id} AND status = 'offen' AND gueltig_bis >= ${heute}::date AND updated_at::text = ${String(z.updated_at_txt)}
         RETURNING id`) as any[];
      if (!frei) return nein(409, "Bitte laden Sie die Seite neu und versuchen Sie es noch einmal.", { code: "GEAENDERT" });
      await verlaufAngebot(Number(z.id), "Kunde (Prüfungsseite)", vermerk, { ip: kontext.ip });
      z = (await angebotLesen({ id: Number(z.id) })) ?? z;
      d = kapitalCDatenAus(z);
      // Aus Teil 1 entstehen Bestellung und Rechnung: Betrag und Titel ziehen mit, sonst käme die Rechnung über den alten Preis.
      await sqlPool`UPDATE fiaon_global_angebot_teile SET betrag_cents = ${kapitalCHeuteCents(d.parameter)}, titel = ${kapitalCTeil1TitelFuer(d.parameter, true)}
                     WHERE angebot_id = ${z.id} AND nr = 1 AND bestell_ref IS NULL`;
    }
    return fertig(ergebnis, true);
  }

  if (body?.phase === "gesamt") {
    const jahre = Number(body?.laufzeitJahre);
    if (!kapitalCLaufzeitGueltig(jahre, d.parameter)) return nein(400, "Bitte wählen Sie Ihre Laufzeit.", { code: "LAUFZEIT" });
    const fehlt = kapitalCPflichtFehlen(d);
    if (fehlt.length) return nein(409, kapitalCAngabenFehlen(d) ? "Bitte tragen Sie zuerst Ihre Angaben ein." : "Wir vervollständigen Ihre Unterlagen gerade und melden uns gleich bei Ihnen.", { code: kapitalCAngabenFehlen(d) ? "ANGABEN" : "PFLICHTFELDER" });
    const b = d.parameter.bestand ?? null;
    let gesellschaft = b?.name ?? "";
    if (!b) { const n = namenPruefen(body?.llc); if (!n.ok) return nein(400, n.error, { code: "LLC", feld: n.feld }); gesellschaft = n.name; }
    const w = d.parameter.rahmenWahl; const p = pruefDatenDerZeile(z);
    if (!p?.vorhaben || !p.zahlen) return nein(409, "Bitte beantworten Sie noch die Fragen zu Ihrem Vorhaben.", { code: "VORHABEN" });
    return fertig(ergebnisGesamt({
      handy: !!p.handy?.bestaetigtAm, vorhaben: vorhabenKurz(p.vorhaben), ...(p.leistungen ? { leistungen: p.leistungen } : {}),
      name: `${d.kunde.vorname} ${d.kunde.nachname}`, gesellschaft, bestand: !!b, betrag: w ? kapitalCUsd(w.gewaehltUsd) : kapitalCEur(d.parameter.betragCents), jahre,
      rate: kapitalCEurCent(kapitalCPlan(d.parameter, jahre).monatsrateCents), offen: 0,
    }));
  }
  return nein(400, "Bitte laden Sie die Seite neu.");
}
