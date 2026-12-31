// ═══════════════════════════════════════════════════════════════════════════
// E-665 (Justin 30.12.2026: „dass ich mich selbst durchklicken könnte, so wie es der Kunde bekommt, vom Formular bis zum Abschluss“)
// DIE VORFÜHRUNG — der ganze Weg eines Leads mit einem erfundenen Vorgang, ohne eine einzige Zeile in der Datenbank
//
// Der Browser trägt den Stand (Angaben, Wahl, Antworten) und schickt ihn mit; hier entsteht daraus eine Angebotszeile nur im Speicher.
// Danach laufen DIESELBEN Funktionen wie beim Kunden: Angaben prüfen, Anschrift und Mail-Domäne nachsehen, Rahmen, Vertrag, Übersicht,
// Eingang, Auftragsbestätigung. Was sich beim Kunden ändert, ändert sich hier mit. Gesendet wird nichts — außer dem SMS-Code an die
// Nummer, die in der Vorführung eingetippt wird (streng gebremst). Zugang nur mit einem gestempelten Schlüssel, der abläuft.
// ═══════════════════════════════════════════════════════════════════════════
import { createHmac, timingSafeEqual } from "node:crypto";
import { berlinToday } from "./fiaon-time";
import type { AngebotZeile, AnnahmeKontext } from "./fiaon-global-angebot";
import {
  gebremst, ZU_VIEL, kapitalCDatenAus, kapitalCEingereichtAntwort, kapitalCKundenSicht, kapitalCSchalterBeiAnnahme, kapitalCWahlAus, type Antwort,
} from "./fiaon-global-angebot-kapital-c";
import { anschriftPruefen, hoechstens, mailErreichbar, parameterMitGesellschaft, rueckrufAuswahl } from "./fiaon-pruef-phasen";
import * as K from "@shared/fiaon-global-angebot-kapital-c";
import * as P from "@shared/fiaon-pruef-phasen";
import { kapitalAnnahmeMail } from "@shared/fiaon-kapital-annahme-mail";
import { nummerE164, nummerGleich, telefonMaske, telefonText } from "@shared/fiaon-angaben-aendern";

const REF = "FIAON-IA-MUSTER";
const TOKEN = "vorfuehrung";
type Roh = Record<string, any>;
type Land = "DE" | "AT" | "CH";
type Stand = { lead: { vorname: string; nachname: string; email: string; telefon: string; land: Land }; kunde: Roh | null; usd: number; bestand: Roh | null; begonnen: boolean; daten: P.PruefDaten; wahl: Roh | null; staat: string | null };
const nein = (status: number, error: string, extra: Roh = {}): Antwort => ({ status, body: { ok: false, error, ...extra } });
const kurz = (x: unknown, n = 80) => String(x ?? "").replace(/[<>\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, n);

// ── Der Schlüssel im Link: „<Ablauf in Sekunden>.<Stempel>“ ──
const stempel = (bis: number) => createHmac("sha256", process.env.SESSION_SECRET || process.env.PORTAL_SESSION_SECRET || "fiaon-dev-vorfuehrung").update(`pruef-vorfuehrung.${bis}`).digest("base64url").slice(0, 32);
export function vorfuehrungSchluessel(tage = 14, jetzt = Date.now()): string { const bis = Math.floor(jetzt / 1000) + Math.min(60, Math.max(1, tage)) * 86_400; return `${bis}.${stempel(bis)}`; }
export function vorfuehrungGueltig(key: unknown, jetzt = Date.now()): boolean {
  const m = /^(\d{9,11})\.([A-Za-z0-9_-]{32})$/.exec(String(key ?? ""));
  if (!m || Number(m[1]) * 1000 < jetzt) return false;
  const a = Buffer.from(stempel(Number(m[1]))), b = Buffer.from(m[2]);
  return a.length === b.length && timingSafeEqual(a, b);
}

// ── Stand lesen: alles aus dem Browser läuft durch dieselben Prüfer wie beim Kunden ──
function standLesen(r: Roh): Stand {
  const l = r?.lead ?? {}; const land: Land = l.land === "AT" || l.land === "CH" ? l.land : "DE";
  const v = P.vorhabenPruefen(r?.daten?.vorhaben ?? {}), z = P.zahlenPruefen(r?.daten?.zahlen ?? {});
  const h = r?.daten?.handy; const nr = h?.nummer ? nummerE164(kurz(h.nummer, 24), land) : null;
  const b = r?.bestand ? P.bestandPruefen(r.bestand, berlinToday()) : null;
  return {
    lead: { vorname: kurz(l.vorname) || "Maximilian", nachname: kurz(l.nachname) || "Muster", email: kurz(l.email, 160).toLowerCase() || "max.muster@fiaon.com", telefon: kurz(l.telefon, 24), land },
    kunde: r?.kunde && typeof r.kunde === "object" ? r.kunde : null, usd: Number(r?.usd) || 250_000, bestand: b?.ok ? b.wahl : null, begonnen: r?.begonnen === true,
    daten: { ...(nr ? { handy: { nummer: nr, bestaetigtAm: h.bestaetigtAm ? kurz(h.bestaetigtAm, 30) : null, ...(h.offen ? { offen: kurz(h.offen, 30) } : {}) } } : {}), ...(v.ok ? { vorhaben: v.wert } : {}), ...(z.ok ? { zahlen: z.wert } : {}), ...(r?.daten?.leistungen ? { leistungen: P.leistungenPruefen(r.daten.leistungen) } : {}) } as P.PruefDaten,
    staat: P.pruefStaat(r?.staat)?.name ?? null,
    wahl: r?.wahl && typeof r.wahl === "object" ? r.wahl : null,
  };
}
async function zeile(s: Stand, status: "offen" | "eingereicht" = "offen", schalter: Roh = {}): Promise<AngebotZeile> {
  const { verkaufEinstellung } = await import("./fiaon-global-verkauf");
  const { verkaufAngebotParameter } = await import("@shared/fiaon-global-verkauf");
  const est = verkaufEinstellung();
  let par: Roh = { ...K.KAPITAL_C_VORGABEN, ...verkaufAngebotParameter(250_000, est), ...(s.staat ? { bundesstaat: s.staat } : {}), ...(s.begonnen ? { ohneWiderruf: true } : {}) };
  const voll = K.kapitalCParameterAus(par as any);
  if (voll.rahmenWahl && K.kapitalCRahmenGueltig(voll.rahmenWahl, s.usd)) { const n = K.kapitalCRahmenAnwenden(voll, s.usd); par = { ...par, betragCents: n.betragCents, erfolgCents: n.erfolgCents, rahmenWahl: n.rahmenWahl }; }
  if (s.bestand) par = parameterMitGesellschaft(par, s.bestand as any) ?? par;
  const bis = new Date(Date.parse(`${berlinToday()}T12:00:00Z`) + 7 * 864e5).toISOString().slice(0, 10);
  const leer = { art: "privat", anrede: "", geburtsdatum: "", geburtsort: "", staatsangehoerigkeit: "", strasse: "", plz: "", ort: "", ausweise: [] };
  return {
    id: 0, angebot_ref: REF, status, fassung: K.KAPITAL_C_FASSUNG, gueltig_bis: bis, verlauf: [], person_id: null, updated_at_txt: "", teile: [],
    kunde: { ...leer, ...s.lead, ...(s.kunde ?? {}), email: s.lead.email, telefon: s.daten.handy?.nummer ?? s.lead.telefon },
    parameter: par, buergin: est.buergin ?? { name: "Schwarzott Global LLC", bundesstaat: "Florida", anschrift: "Miami, Florida", registernummer: "MUSTER", vertreter: "Muster", funktion: "Manager" },
    schalter: { [P.PRUEF_DATEN_SCHLUESSEL]: s.daten, ...schalter },
  } as AngebotZeile;
}
async function sichtAus(s: Stand): Promise<Roh> {
  const b = (await kapitalCKundenSicht(TOKEN, await zeile(s), { phasen: true })).body as Roh;
  return { ...b, vertragPdf: "" };
}

/** Jeder Schritt der Vorführung. Antwortet mit denselben Feldern wie der echte Weg, dazu `stand` für den nächsten Schritt. */
export async function vorfuehrungSchritt(was: string, body: Roh, kontext: AnnahmeKontext): Promise<Antwort> {
  if (gebremst(`vf-ip:${kontext.ip}`, 240, 30 * 60_000)) return nein(429, ZU_VIEL);
  let s = standLesen(body?.stand ?? {}); const e: Roh = body?.eingabe ?? {}; const heute = berlinToday();
  const ja = (r: Roh = {}): Antwort => ({ status: 200, body: { ok: true, ...r, stand: s } });
  if (was === "sicht") return ja({ sicht: await sichtAus(s) });
  if (was === "mail") {
    const M = await import("./fiaon-lead-selbst-pruefung");
    const { selbstPruefMail } = await import("@shared/fiaon-lead-selbst-pruefung");
    const { gmailAbsenderFuerVorschau, gespraechsLageLesen } = await import("./fiaon-global-lead-post");
    const { leadAnredeZeile } = await import("@shared/fiaon-global-lead-texte");
    const gl = await gespraechsLageLesen().catch(() => null); const sig = await gmailAbsenderFuerVorschau();
    const bis = new Date(Date.parse(`${heute}T12:00:00Z`) + 7 * 864e5).toISOString().slice(0, 10);
    const m = selbstPruefMail({ jetzt: new Date(), anredeName: leadAnredeZeile(`${s.lead.vorname} ${s.lead.nachname}`, "de").replace(/^Guten Tag\s*/, "").replace(/,\s*$/, "").trim(),
      vorhabenSatz: "Sie möchten so bald wie möglich starten, auch für Ihr Unternehmen hier.", fund: { firma: null, ort: null, satz: null }, link: "https://fiaon.com/business/pruefung/muster", reserviertBisText: M.tagLang(bis),
      terminLink: "https://fiaon.com/g/Muster0001", ansprechperson: gl && !gl.justin ? gl.name : null, vorgang: REF });
    return ja({ mail: { betreff: m.betreff, preheader: m.preheader, von: sig.name, html: (await M.selbstMailHtml(m, sig, M.selbstMailAlsLeadMail(m).fussSatz)).html } });
  }
  if (was === "kapital-angaben") {
    const p = K.kapitalCAngabenPruefen(kapitalCDatenAus(await zeile(s)).kunde, e, heute);
    if (!p.ok) return nein(400, p.error, { code: "ANGABEN", feld: p.feld });
    s = { ...s, kunde: p.kunde as unknown as Roh, lead: { ...s.lead, land: p.kunde.land as Land } };
    return ja({ ...(await sichtAus(s)), gespeichert: true });
  }
  if (was === "kapital-rahmen") {
    const w = kapitalCDatenAus(await zeile(s)).parameter.rahmenWahl;
    if (!w || !K.kapitalCRahmenGueltig(w, Number(e.usd))) return nein(400, "Bitte wählen Sie einen Rahmen auf dem Regler.", { code: "RAHMEN" });
    s = { ...s, usd: Number(e.usd) };
    return ja({ ...(await sichtAus(s)), gespeichert: true });
  }
  if (was === "pruef-phase") return phase(s, e, kontext, heute);
  if (was === "annehmen") {
    const d = kapitalCDatenAus(await zeile(s));
    if (K.kapitalCPflichtFehlen(d).length) return nein(409, K.kapitalCAnnahmeTexte(d).gesperrt, { code: "PFLICHTFELDER" });
    const { llcWahlPruefen } = await import("@shared/fiaon-global-angebot-begleit");
    const { firmaUnterschriftPruefen } = await import("./fiaon-global-angebot-firma");
    const llc = d.parameter.bestand ? { ok: true as const, wahl: { wunsch: d.parameter.bestand.name, alternative1: "", alternative2: "" } } : llcWahlPruefen(e.llc);
    if (!llc.ok) return nein(400, llc.error, { code: "LLC", feld: llc.feld });
    const jahre = Number(e.laufzeitJahre);
    if (!K.kapitalCLaufzeitGueltig(jahre, d.parameter)) return nein(400, "Bitte wählen Sie Ihre Laufzeit.", { code: "LAUFZEIT" });
    const u = firmaUnterschriftPruefen(e.unterschrift, { vertretung: { nachname: d.kunde.nachname } } as any);
    if (!u.ok) return nein(400, u.error, { code: u.code });
    const wahl = { llc: llc.wahl, laufzeitJahre: jahre, sofortBeginn: true, ...(d.parameter.fastTrackWahl ? { fastTrack: e.fastTrack === true } : {}) };
    s = { ...s, wahl };
    return ja({ status: "eingereicht", ...(await eingang(s)) });
  }
  if (was === "annahme") return annahme(s, ja);
  return nein(404, "Diesen Schritt gibt es nicht.");
}

/** Die Zeile nach der Unterschrift (nur im Speicher; die Unterschrift selbst bleibt im Browser). */
async function eingereichteZeile(s: Stand): Promise<AngebotZeile> {
  const d = kapitalCDatenAus(await zeile(s)); const w = s.wahl as any;
  const plan = K.kapitalCPlan(d.parameter, Number(w?.laufzeitJahre));
  return zeile(s, "eingereicht", kapitalCSchalterBeiAnnahme(d, w, plan, { am: new Date().toISOString(), name: `${d.kunde.vorname} ${d.kunde.nachname}` } as any) as Roh);
}
async function eingang(s: Stand): Promise<Roh> {
  const a = (await kapitalCEingereichtAntwort(await eingereichteZeile(s))) as Roh;
  return { ...a, vertragUrl: null };
}

async function phase(s0: Stand, e: Roh, kontext: AnnahmeKontext, heute: string): Promise<Antwort> {
  let s = s0; const d = kapitalCDatenAus(await zeile(s));
  const ja = (r: Roh = {}): Antwort => ({ status: 200, body: { ok: true, ...r, stand: s } });
  if (e.phase === "person") {
    if (K.kapitalCAngabenFehlen(d)) return nein(409, "Bitte tragen Sie zuerst Ihre Angaben ein.", { code: "ANGABEN" });
    s = { ...s, begonnen: true };
    const [anschrift, mail] = await Promise.all([hoechstens(anschriftPruefen(d.kunde), 5000, false), hoechstens(mailErreichbar(d.kunde.email), 4000, false)]);
    return ja({ ergebnis: P.ergebnisPerson({ land: d.kunde.land, anschrift, mail }), sicht: await sichtAus(s) });
  }
  if (e.phase === "handy-code" || e.phase === "handy-pruefen" || e.phase === "handy-ohne") {
    const S = await import("./fiaon-sms-code"); const alt = s.daten.handy ?? null; const land = s.lead.land;
    if (e.phase === "handy-code") {
      const nr = P.mobilNummer(kurz(e.nummer, 40) || (alt?.nummer ?? d.kunde.telefon), land);
      if (!nr) return nein(400, S.SMS_TEXTE.nummer, { code: "NUMMER", feld: "handy", ohneMoeglich: true });
      if (alt?.bestaetigtAm && nummerGleich(alt.nummer, nr)) return ja({ bestaetigt: true, maske: telefonMaske(nr) });
      if (gebremst("vf-sms", 20, 24 * 3_600_000)) return nein(429, S.SMS_TEXTE.bremse, { code: "BREMSE", feld: "handy", ohneMoeglich: true });
      const r = await S.smsCodeSenden({ nummer: nr, ip: kontext.ip, schluessel: `vorfuehrung:${nr}` });
      if (!r.ok && r.art !== "ausfall") return nein(r.art === "bremse" ? 429 : 400, r.error, { code: r.art.toUpperCase(), feld: "handy", ohneMoeglich: r.art === "bremse" });
      s = { ...s, daten: { ...s.daten, handy: { nummer: nr, bestaetigtAm: null, offen: r.ok ? "gesendet" : "ausfall" } } };
      return ja({ maske: telefonMaske(nr), ...(r.ok ? {} : { ausfall: true }) });
    }
    if (e.phase === "handy-ohne") {
      const getippt = kurz(e.nummer, 40); const neu = getippt ? P.mobilNummer(getippt, land) ?? nummerE164(getippt, land) : null;
      if (neu && !alt?.bestaetigtAm) { s = { ...s, daten: { ...s.daten, handy: { nummer: neu, bestaetigtAm: null, offen: "ohne Code weiter" } } }; return ja(); }
      if (alt && !alt.bestaetigtAm) s = { ...s, daten: { ...s.daten, handy: { ...alt, offen: "ohne Code weiter" } } }; return ja(); }
    if (!alt) return nein(409, "Bitte fordern Sie zuerst einen Code an.", { code: "OHNE" });
    const r = await S.smsCodePruefen({ nummer: alt.nummer, code: e.code, ip: kontext.ip });
    if (!r.ok) return nein(r.art === "bremse" ? 429 : 400, r.error, { code: r.art.toUpperCase(), feld: "code", ohneMoeglich: r.art !== "falsch" });
    s = { ...s, daten: { ...s.daten, handy: { nummer: alt.nummer, bestaetigtAm: new Date().toISOString() } } };
    return ja({ bestaetigt: true, maske: telefonMaske(alt.nummer), sicht: await sichtAus(s) });
  }
  if (e.phase === "vorhaben" || e.phase === "zahlen") {
    const v = e.phase === "vorhaben" ? P.vorhabenPruefen(e) : P.zahlenPruefen(e);
    if (!v.ok) return nein(400, v.error, { code: e.phase.toUpperCase(), feld: v.feld });
    s = { ...s, daten: { ...s.daten, [e.phase]: v.wert } };
    return ja();
  }
  if (e.phase === "leistungen") { s = { ...s, daten: { ...s.daten, leistungen: P.leistungenPruefen(e) } }; return ja(); }
  if (e.phase === "gesellschaft") {
    if (e.art === "bestand") {
      const b = P.bestandPruefen(e.bestand, heute);
      if (!b.ok) return nein(400, b.error, { code: "BESTAND", feld: b.feld });
      s = { ...s, bestand: b.wahl as unknown as Roh };
      return ja({ ergebnis: P.ergebnisBestand({ name: b.wahl.name, staat: b.wahl.bundesstaat, monate: b.monate }), sicht: await sichtAus(s) });
    }
    const n = P.namenPruefen(e.llc);
    if (!n.ok) return nein(400, n.error, { code: "LLC", feld: n.feld });
    const staatRoh = kurz(e.bundesstaat, 40); const staat = P.pruefStaat(staatRoh);
    if (staatRoh && !staat) return nein(400, "Bitte wählen Sie einen der drei Bundesstaaten.", { code: "STAAT", feld: "staat" });
    s = { ...s, bestand: null, staat: staat?.name ?? s.staat };
    return ja({ ergebnis: P.ergebnisNeu({ name: n.name, staat: kapitalCDatenAus(await zeile(s)).parameter.bundesstaat, ausweich: n.ausweich }), sicht: await sichtAus(s) });
  }
  if (e.phase === "gesamt") {
    const jahre = Number(e.laufzeitJahre);
    if (!K.kapitalCLaufzeitGueltig(jahre, d.parameter)) return nein(400, "Bitte wählen Sie Ihre Laufzeit.", { code: "LAUFZEIT" });
    if (K.kapitalCPflichtFehlen(d).length) return nein(409, "Bitte tragen Sie zuerst Ihre Angaben ein.", { code: "ANGABEN" });
    if (!s.daten.vorhaben || !s.daten.zahlen) return nein(409, "Bitte beantworten Sie noch die Fragen zu Ihrem Vorhaben.", { code: "VORHABEN" });
    let gesellschaft = d.parameter.bestand?.name ?? "";
    if (!d.parameter.bestand) { const n = P.namenPruefen(e.llc); if (!n.ok) return nein(400, n.error, { code: "LLC", feld: n.feld }); gesellschaft = n.name; }
    return ja({ ergebnis: P.ergebnisGesamt({ handy: !!s.daten.handy?.bestaetigtAm, vorhaben: P.vorhabenKurz(s.daten.vorhaben), ...(s.daten.leistungen ? { leistungen: s.daten.leistungen } : {}), name: `${d.kunde.vorname} ${d.kunde.nachname}`, gesellschaft, bestand: !!d.parameter.bestand,
      betrag: K.kapitalCUsd(d.parameter.rahmenWahl?.gewaehltUsd ?? s.usd), jahre, rate: K.kapitalCEurCent(K.kapitalCPlan(d.parameter, jahre).monatsrateCents), offen: 0 }) });
  }
  if (e.phase === "rueckruf") {
    const w = rueckrufAuswahl(s.lead.land).find((x) => x.wert === String(e.wann ?? ""));
    if (!w) return nein(400, "Diese Zeit ist gerade vergeben. Bitte wählen Sie eine andere.", { code: "ZEIT", zeiten: rueckrufAuswahl(s.lead.land) });
    s = { ...s, daten: { ...s.daten, rueckruf: { wann: w.wert, text: w.text, am: new Date().toISOString() } } };
    return ja({ text: w.text });
  }
  return nein(400, "Bitte laden Sie die Seite neu.");
}

/** „Sie nehmen an“: die Auftragsbestätigung, wie sie der Kunde bekommt — aus denselben Texten wie kapitalCVertragsbestaetigung. */
async function annahme(s: Stand, ja: (r?: Roh) => Antwort): Promise<Antwort> {
  if (!s.wahl) return nein(409, "Bitte spielen Sie die Prüfung zuerst bis zum Ende durch.");
  const z = await eingereichteZeile(s); const d = kapitalCDatenAus(z); const w = kapitalCWahlAus(z)!; const par = d.parameter;
  const ft = K.kapitalCMitFastTrack(par, w as any); const T = K.KAPITAL_C_BESTAETIGUNG, PB = K.KAPITAL_C_PRUEFUNG.bestaetigung;
  const llc = w.llc.wunsch || "Ihre Gesellschaft"; const plan = K.kapitalCPlan(par, w.laufzeitJahre);
  const jetzt = new Date(); const tag = jetzt.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" });
  const absaetze = K.kapitalCBestaetigungAbsaetze(d, { wahl: w as any, angenommen: tag, llc, reisepassFehlt: true, pruefEingegangen: tag });
  const heute = K.kapitalCEur(K.kapitalCHeuteCents(par, ft));
  const daten = T.daten({ ref: d.ref, llc, laufzeit: `${w.laufzeitJahre} Jahre · Monatsrate ${K.kapitalCEurCent(plan.monatsrateCents)} (Rechenbeispiel)`, heute, zweck: "MUSTER", sofort: par.zahlungszielTage <= 0, faellig: null })
    .map((x) => (x.label === PB.faelligLabelAlt ? { ...x, label: PB.faelligLabel } : x));
  const { freitextRendern } = await import("../mail/motor"); const { GLOBAL_ROLLEN } = await import("@shared/fiaon-global");
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // E-677: dieselbe Glückwunsch-Mail wie im echten Versand (kapitalAnnahmeMail).
  const G = kapitalAnnahmeMail(d, { absaetze, llc, fastTrack: ft, reisepassFehlt: true, eingegangen: tag, zweck: "MUSTER", anrufer: await import("./fiaon-annahme-anruf").then((m) => m.annahmeAnrufer()).catch(() => null) });
  const r = freitextRendern({ betreff: G.betreff, absender: "welcome", text: absaetze.join("\n\n"), baustein: {
    betreff: G.betreff, preheader: G.preheader, titel: G.titel, persoenlich: true, bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
    absaetze: G.absaetze, feier: G.feier, daten: daten.map((x) => ({ label: esc(x.label), wert: esc(x.wert) })), knopf: { text: G.knopf, url: "https://fiaon.com/" }, knopfNach: G.knopfNach, knopfZeile: G.knopfZeile, punkte: G.punkte,
    ...(G.anhang ? { anhang: G.anhang } : {}), fussnote: esc(T.fussnote) } });
  return ja({ annahme: {
    name: `${d.kunde.vorname} ${d.kunde.nachname}`, angaben: P.pruefDatenZeilen(s.daten, telefonText), gesellschaft: llc, kapital: K.kapitalCUsd(par.rahmenWahl?.gewaehltUsd ?? s.usd), jahre: w.laufzeitJahre,
    heute, honorar: K.kapitalCEur(par.erfolgCents), jahr: K.kapitalCEur(par.jahresCents), betreff: r.betreff, html: r.html,
  } });
}
