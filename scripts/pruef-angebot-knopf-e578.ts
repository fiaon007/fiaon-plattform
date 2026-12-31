// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-578 (17.12.2026): „PERSÖNLICHES ANGEBOT ERSTELLEN“ IM RAUM FIRMEN
// NUR gegen das lokale Postgres 127.0.0.1:54329 (eigene Kopie, Name fiaon_pruefstand_…). Fährt den ECHTEN Code
// (officeAngebotAnlegen → verkaufAdresseLage → kapitalCAnlegen; Kundenseite kapitalCZeileFuerToken/kapitalCAngabenSpeichern) mit
// erfundenen Daten (Marke Q578, Adressen *.invalid). Netz und Mail abgeklemmt (fetch fängt jeden Aufruf, kein Brevo-Schlüssel).
//   A  rein: Raster, Eingabe, Parameter (alle Schalter), Sätze zum Kopieren (Wortwand, kein Bank-Satz), Meldung an Justin
//   B  Datenbank: Angebot entsteht mit allen Schaltern, Link gültig, Kunde kann nach seinen Angaben unterschreiben (annahmeBereit)
//   C  kein zweites Angebot zur selben Adresse (Link des offenen zurück), gesperrt bei eingereicht/angenommen/Akte/abgelehnt/verfallen
//   D  keine Kundenmail, Meldung an Justin versucht, Zeile an der Karte; Notschalter und fehlende Bürgin sperren; Eingabefehler
//   E  Wand: wer darf (angeboteDarf), Ansicht, Route und Seite im Quelltext; Honorarrechner nutzt dieselbe Suche (verkaufStarten)
//
//   PGSSLMODE=require createdb -h 127.0.0.1 -p 54329 -U fiaon -T fiaon_pruefstand fiaon_pruefstand_e578
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> \
//     DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e578 scripts/pruef-angebot-knopf-e578.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import postgres from "postgres";

const URL = String(process.env.DATABASE_URL || "");
if (!/@127\.0\.0\.1:54329\/fiaon_pruefstand_/.test(URL)) throw new Error("Nur gegen den lokalen Prüfstand 127.0.0.1:54329/fiaon_pruefstand_…!");
process.env.CRONS = "aus";
process.env.NODE_ENV = "development";
process.env.SESSION_SECRET = process.env.SESSION_SECRET || "pruefstand";
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "TWILIO_AUTH_TOKEN", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "META_CAPI_TOKEN", "AIRWALLEX_API_KEY", "WHATSAPP_TOKEN", "GOOGLE_SERVICE_ACCOUNT_JSON"]) delete process.env[k];

const sql = postgres(URL, { ssl: "require", max: 2, onnotice: () => {} });
const M = "q578";
const AG = 99578;
const AGENT = { id: AG, name: "Prüf Daniel E578" };
const mail = (x: string) => `kunde-${x}@${M}.invalid`;

// Netz abgeklemmt — jeder Aufruf wird gezählt und sein Körper gemerkt (keine Mail darf an eine Kunden-Adresse gehen).
const netz: { url: string; body: string }[] = [];
globalThis.fetch = (async (url: any, init?: any) => { netz.push({ url: String(url).split("?")[0], body: String(init?.body ?? "") }); return new Response("blockiert", { status: 599 }); }) as any;
const warnungen: string[] = [];
const warnOrig = console.warn.bind(console);
console.warn = (...a: unknown[]) => { warnungen.push(a.map(String).join(" ")); warnOrig(...a); };
const logOrig = console.log.bind(console);

let fehler = 0; let gut = 0;
const ok = (name: string, bed: unknown, info: unknown = "") => {
  if (bed) gut++; else fehler++;
  logOrig(`${bed ? "  ok  " : "  ROT "} ${name}${!bed && info !== "" ? `  — ${typeof info === "string" ? info : JSON.stringify(info).slice(0, 600)}` : ""}`);
};
const titel = (t: string) => logOrig(`\n── ${t} ${"─".repeat(Math.max(0, 96 - t.length))}`);
const berlinTag = (versatz = 0) => new Date(Date.now() + versatz * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
const lies = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const ohneKommentare = (q: string) => q.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
const obj = (v: unknown): any => { let x = v; for (let i = 0; i < 2 && typeof x === "string"; i++) { try { x = JSON.parse(x); } catch { return {}; } } return x ?? {}; };

const EINSTELLUNG = { an: true, buerginRegister: "PRUEF578X", buerginAktiv: false, buerginStandAm: berlinTag(), kursUsdJeEur: 1.0733, kursDatum: berlinTag(-1), team: [], tagesGrenze: 25, selbstMaxUsd: 950_000 };
process.env.GLOBAL_VERKAUF = JSON.stringify(EINSTELLUNG);

async function aufraeumen() {
  const ang = (await sql`SELECT id, angebot_ref FROM fiaon_global_angebote WHERE lower(kunde->>'email') LIKE ${`%@${M}.invalid`}`.catch(() => [])) as any[];
  const ids = ang.map((r) => Number(r.id)); const refs = ang.map((r) => String(r.angebot_ref));
  if (ids.length) {
    await sql`DELETE FROM fiaon_global_angebot_teile WHERE angebot_id = ANY(${ids})`.catch(() => {});
    await sql`DELETE FROM fiaon_global_angebote WHERE id = ANY(${ids})`;
  }
  for (const r of refs) {
    const todos = ((await sql`SELECT id FROM fiaon_betreiber_todos WHERE schluessel LIKE ${`global:${r}:%`}`.catch(() => [])) as any[]).map((t) => Number(t.id));
    if (todos.length) {
      await sql`DELETE FROM fiaon_betreiber_todo_beitraege WHERE todo_id = ANY(${todos})`.catch(() => {});
      await sql`DELETE FROM fiaon_betreiber_todos WHERE id = ANY(${todos})`.catch(() => {});
    }
  }
  await sql`DELETE FROM fiaon_global_auftraege WHERE email LIKE ${`%@${M}.invalid`}`.catch(() => {});
  const karten = ((await sql`SELECT id FROM fiaon_firmen_leads WHERE firma LIKE ${"Q578 %"}`) as any[]).map((r) => Number(r.id));
  if (karten.length) {
    await sql`DELETE FROM fiaon_firmen_log WHERE firma_id = ANY(${karten})`;
    await sql`DELETE FROM fiaon_firmen_leads WHERE id = ANY(${karten})`;
  }
  await sql`DELETE FROM fiaon_mail_log WHERE empfaenger LIKE ${`%@${M}.invalid`}`.catch(() => {});
}
async function karte(x: string, o: { ansprechpartner?: string; telefon?: string | null } = {}): Promise<number> {
  const [r] = (await sql`
    INSERT INTO fiaon_firmen_leads (firma, ansprechpartner, telefon, email, quelle, status)
    VALUES (${`Q578 Prüf ${x} GmbH`}, ${o.ansprechpartner ?? `Prüf ${x.toUpperCase()} Mustermann`}, ${o.telefon ?? "+49 30 5550578"}, ${mail(x)}, 'pruefstand', 'neu')
    RETURNING id`) as any[];
  return Number(r.id);
}
const eingabe = (x: string, mehr: Record<string, unknown> = {}) => ({
  vonUsd: 100_000, bisUsd: 300_000, gewaehltUsd: 250_000, bundesstaat: "Delaware",
  anrede: "Herr", vorname: "Prüf", nachname: `Mustermann ${x.toUpperCase()}`.replace(/ /g, "-"), email: mail(x), telefon: "+49 30 5550578", land: "DE", ...mehr,
});
const angeboteZu = async (x: string) => (await sql`SELECT id, angebot_ref, status, fassung, parameter, kunde, verlauf, erstellt_von, gueltig_bis, person_id FROM fiaon_global_angebote WHERE lower(kunde->>'email') = ${mail(x)} ORDER BY id`) as any[];

async function main() {
  const O = await import("../shared/fiaon-global-angebot-office");
  const V = await import("../shared/fiaon-global-verkauf");
  const C = await import("../shared/fiaon-global-angebot-kapital-c");
  const { wandPruefen } = await import("../shared/fiaon-wortverbote");
  const { radarBankVorbehalt } = await import("../shared/fiaon-radar");

  // ═════════════════════════════════════════════════════════════════════════
  titel("A  Rein: Raster, Eingabe, Parameter, Sätze, Meldung");
  const max = O.officeAngebotMaxUsd(950_000);
  const s = O.officeAngebotStopps(max);
  ok("A1 Deckel 950.000 US-$ (ab 1 Mio. persönlich in Miami); kleinere Einstellung schneidet ab", max === 950_000 && O.officeAngebotMaxUsd(250_000) === 250_000 && O.officeAngebotMaxUsd(5_000_000) === 950_000, { max });
  ok("A1 Raster: 50.000 bis 250.000 in Zehntausendern, darüber Fünfzigtausender, ohne die Million", s[0] === 50_000 && s.includes(250_000) && !s.includes(260_000) && s.includes(300_000) && s.includes(950_000) && !s.includes(1_000_000)
    && s.filter((u) => u <= 250_000).every((u, i, a) => i === 0 || u - a[i - 1] === 10_000) && s.filter((u) => u >= 250_000).every((u, i, a) => i === 0 || u - a[i - 1] === 50_000), s);
  const vs = O.officeAngebotVorschlag(max);
  ok("A1 Vorschlag liegt auf dem Raster, von < vorgewählt ≤ bis", s.includes(vs.vonUsd) && s.includes(vs.bisUsd) && s.includes(vs.gewaehltUsd) && vs.vonUsd < vs.bisUsd && vs.gewaehltUsd >= vs.vonUsd && vs.gewaehltUsd <= vs.bisUsd, vs);
  const gutE = O.officeAngebotEingabeLesen(eingabe("a"), max);
  ok("A2 gültige Eingabe", gutE.ok && gutE.eingabe.email === mail("a") && gutE.eingabe.bundesstaat === "Delaware", gutE);
  const feld = (roh: Record<string, unknown>) => { const r = O.officeAngebotEingabeLesen({ ...eingabe("a"), ...roh }, max); return r.ok ? "ok" : r.feld; };
  ok("A2 Rahmen: von ≥ bis, vorgewählt außerhalb, abseits des Rasters, 1 Mio., über dem Deckel → Feld „rahmen“",
    feld({ vonUsd: 300_000, bisUsd: 300_000 }) === "rahmen" && feld({ gewaehltUsd: 310_000 }) === "rahmen" && feld({ gewaehltUsd: 155_000 }) === "rahmen"
    && feld({ bisUsd: 1_000_000 }) === "rahmen" && O.officeAngebotEingabeLesen(eingabe("a", { bisUsd: 300_000 }), 250_000).ok === false);
  ok("A2 Bundesstaat: Nevada abgelehnt, leer = Delaware, Florida/Wyoming angenommen", feld({ bundesstaat: "Nevada" }) === "bundesstaat"
    && (O.officeAngebotEingabeLesen({ ...eingabe("a"), bundesstaat: "" }, max) as any).eingabe?.bundesstaat === "Delaware" && feld({ bundesstaat: "Florida" }) === "ok" && feld({ bundesstaat: "wyoming" }) === "ok");
  ok("A2 Land: nur DE/AT/CH (Österreich wie alle, E-576), anderes Land → Feld „land“", feld({ land: "AT" }) === "ok" && feld({ land: "CH" }) === "ok" && feld({ land: "ANDERES" }) === "land" && feld({ land: "" }) === "land");
  ok("A2 Kontakt: Name, Mail Pflicht; Telefon freiwillig, aber nicht Unsinn", feld({ vorname: "" }) === "vorname" && feld({ nachname: "1x" }) === "nachname" && feld({ email: "keine-mail" }) === "email"
    && feld({ telefon: "" }) === "ok" && feld({ telefon: "abc" }) === "telefon");
  const est0 = { kursUsdJeEur: 1.0733, kursDatum: "2026-12-15", buerginAktiv: false, buerginStandAm: "2026-12-16", team: [], selbstMaxUsd: 950_000 };
  const roh = O.officeAngebotParameter({ ...(gutE as any).eingabe, bundesstaat: "Florida" }, est0);
  const par = C.kapitalCNeuesAngebotParameter(roh);
  // E-584 (17.12.2026, Justin): Prüfvorbehalt mit freier Unterschrift ALS UNTERNEHMER — Knopf „Prüfung starten“, unsere Annahme schließt den Vertrag.
  ok("A3 Schalter: Prüfvorbehalt + freie Unterschrift + Unternehmer, Daten vom Kunden, Fast-Track-Wahl, Kosten leise, Bürgin „mit der Annahme“, Ton „Zusage“",
    par.pruefVorbehalt === true && par.unterschriftFrei === true && par.unternehmer === true && !par.pruefAnfrage && par.datenVomKunden === true && par.fastTrackWahl === true
    && par.kostenLeise === true && par.buerginMitAnnahme === true && par.tonZusage === true && par.ddAbgeschlossen === false, par);
  ok("A3 Regler 100.000–300.000 in 10.000ern (der Kunde schiebt fein), Stand 250.000, Staffel E-505; Betrag/Honorar folgen der Wahl", JSON.stringify(par.rahmenWahl) === JSON.stringify({ minUsd: 100_000, maxUsd: 300_000, schrittUsd: 10_000, gewaehltUsd: 250_000, staffel: "E-505" })
    && par.erfolgCents === C.kapitalCStaffelHonorarCents(250_000, 1.0733) && par.betragCents === C.kapitalCRahmenEuroCents(250_000, 1.0733), par.rahmenWahl);
  ok("A2 vorgewählt nur auf dem Raster des Honorarrechners (270.000 liegt zwischen 250.000 und 300.000 — nein)", feld({ gewaehltUsd: 270_000 }) === "rahmen");
  ok("A3 Preise wie der Honorarrechner, Florida, Staaten-Fassung E-465, Parameter gültig", par.gruendungCents === V.VERKAUF_PREISE.gruendungCents && par.fastTrackCents === V.VERKAUF_PREISE.fastTrackCents
    && par.jahresCents === V.VERKAUF_PREISE.jahresCents && par.bundesstaat === "Florida" && par.staatenFassung === "E-465" && C.kapitalCParameterFehler(par) === null, C.kapitalCParameterFehler(par));
  const kopien = [
    O.officeAngebotKopie({ anrede: "Herr", vorname: "Prüf", nachname: "Muster" }, { ref: "FIAON-IA-CABCDEF", link: "https://fiaon.com/business/angebot/X.1.y", gueltigBis: "2026-12-24" }, "Prüf Daniel"),
    O.officeAngebotKopie({ anrede: "Frau", vorname: "Prüf", nachname: "Muster" }, { ref: "FIAON-IA-CABCDEF", link: "https://fiaon.com/business/angebot/X.1.y", gueltigBis: "2026-12-24" }, "Prüf Daniel"),
    O.officeAngebotKopie({ anrede: "", vorname: "Prüf", nachname: "Muster" }, { ref: "FIAON-IA-CABCDEF", link: "https://fiaon.com/business/angebot/X.1.y", gueltigBis: "2026-12-24" }, "Prüf Daniel"),
  ];
  ok("A4 Sätze: Anrede passt (Herr, Frau, ohne), Link, Gültigkeit, Absender", kopien[0].whatsapp.startsWith("Guten Tag Herr Muster,") && kopien[0].mailText.startsWith("Sehr geehrter Herr Muster,")
    && kopien[1].mailText.startsWith("Sehr geehrte Frau Muster,") && kopien[2].whatsapp.startsWith("Guten Tag Prüf Muster,")
    && kopien.every((k) => k.whatsapp.includes("https://fiaon.com/business/angebot/X.1.y") && k.mailText.includes("https://fiaon.com/business/angebot/X.1.y") && k.whatsapp.includes("24.12.2026") && k.whatsapp.includes("Prüf Daniel"))
    && kopien[0].mailBetreff === "Ihr Vorhaben zur Prüfung — FIAON Global (FIAON-IA-CABCDEF)", kopien[0]); // E-597: „Prüfung“ statt „Angebot“
  const alleSaetze = kopien.flatMap((k) => [k.whatsapp, k.mailBetreff, k.mailText]).join("\n");
  const verboten: [RegExp, string][] = [[/\bbis zu\b/i, "„bis zu“"], [/garantiert|Garantie/i, "Garantie"], [/Festpreis|Einmalpreis/i, "Festpreis"], [/unverbindlich|keine Zusage/i, "Angst-Satz"],
    [/(Bank|Institut)\w* entscheidet|entscheidet (die|das) (Bank|Institut)/i, "Bank-Satz"], [/\bdu\b|\bdein/i, "Du-Form"], [/kostenlos|Beratung/i, "kostenlos/Beratung"]];
  for (const [w, was] of verboten) ok(`A4 Kundensätze ohne ${was}`, !w.test(alleSaetze), alleSaetze.match(w)?.[0]);
  ok("A4 Kundensätze: Wortwand leer, kein Bank-Vorbehalt (radarBankVorbehalt)", wandPruefen(alleSaetze).length === 0 && radarBankVorbehalt(alleSaetze) === null, { wand: wandPruefen(alleSaetze), bank: radarBankVorbehalt(alleSaetze) });
  ok("A4 Kundensätze gesiezt: „Ihr“, „Sie“", /\bIhr\b/.test(alleSaetze) && /\bSie\b/.test(alleSaetze));
  ok("A4 Weg-Satz (E-584): unterschreiben, „Prüfung starten“, nehmen wir an, steht der Vertrag — nichts weiter tun, kein „zahlungspflichtig“",
    O.OFFICE_ANGEBOT_WEG_SATZ.includes("unterschreiben online und klicken auf „Prüfung starten“") && /Fällt die Prüfung positiv aus, nehmen wir Ihren Auftrag an — damit steht Ihr Vertrag/.test(O.OFFICE_ANGEBOT_WEG_SATZ)
    && /nichts weiter tun/.test(O.OFFICE_ANGEBOT_WEG_SATZ) && !/zahlungspflichtig/i.test(alleSaetze), O.OFFICE_ANGEBOT_WEG_SATZ);
  const meld = O.officeAngebotMeldung((gutE as any).eingabe, { ref: "FIAON-IA-CABCDEF", gueltigBis: "2026-12-24", firmaId: 7 }, "Prüf Daniel", 1.0733);
  ok("A5 Meldung an Justin: Ref, Prüfvorbehalt mit „Prüfung starten“, Rahmen, „keine Mail an den Kunden“, Annahme im Chefbüro", meld.titel.includes("FIAON-IA-CABCDEF") && meld.titel.includes("Prüfvorbehalt") && meld.titel.includes("„Prüfung starten“")
    && /KEINE Mail/.test(meld.text) && meld.text.includes("100.000 US-$ bis 300.000 US-$") && meld.text.includes("„Auftrag annehmen“") && meld.text.includes("nichts mehr"), meld);

  // ═════════════════════════════════════════════════════════════════════════
  titel("B  Datenbank: das Angebot entsteht — mit allen Schaltern, gültigem Link, unterschreibbar");
  const A = await import("../server/lib/fiaon-global-angebot");
  await A.ensureAngebotTabellen();
  await aufraeumen();
  const L = await import("../server/lib/fiaon-global-angebot-office");
  const S = await import("../server/lib/fiaon-global-verkauf");
  const KS = await import("../server/lib/fiaon-global-angebot-kapital-c");
  const mailLogVorher = Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_mail_log WHERE empfaenger LIKE ${`%@${M}.invalid`}`) as any[])[0].n);
  const kA = await karte("a");
  const r1 = await L.officeAngebotAnlegen(kA, eingabe("a"), AGENT);
  ok("B1 angelegt: neu, Ref, absoluter Link auf /business/angebot/…", r1.ok && r1.neu === true && /^FIAON-IA-C[0-9A-F]{6}$/.test(r1.ref) && /^https?:\/\/[^/]+\/business\/angebot\/FIAON-IA-C/.test(r1.link), r1);
  const [zA] = await angeboteZu("a");
  const pA = obj(zA?.parameter);
  ok("B1 Zeile: offen, Fassung C, „Office · Prüf Daniel E578“, gültig vierzehn Tage (seit E-662, vorher sieben)", zA && zA.status === "offen" && /^IA-KAPITAL-.*-C$/.test(zA.fassung) && zA.erstellt_von === "Office · Prüf Daniel E578"
    && new Date(zA.gueltig_bis).toLocaleDateString("en-CA", { timeZone: "UTC" }) === berlinTag(14) && O.OFFICE_ANGEBOT_GUELTIG_TAGE === 14, { status: zA?.status, fassung: zA?.fassung, von: zA?.erstellt_von, bis: zA?.gueltig_bis });
  ok("B1 Parameter in der Datenbank: alle Schalter, Regler, Delaware, Kurs/Bürgin-Stand aus der Einstellung",
    pA.pruefVorbehalt === true && pA.unterschriftFrei === true && pA.unternehmer === true && !pA.pruefAnfrage && pA.tonZusage === true && pA.buerginMitAnnahme === true && pA.datenVomKunden === true && pA.fastTrackWahl === true && pA.kostenLeise === true
    && pA.rahmenWahl?.minUsd === 100_000 && pA.rahmenWahl?.maxUsd === 300_000 && pA.rahmenWahl?.gewaehltUsd === 250_000 && pA.bundesstaat === "Delaware" && pA.kursUsdJeEur === 1.0733 && pA.buerginStandAm === berlinTag(), pA);
  const kuA = obj(zA?.kunde);
  ok("B1 Kunde: Anrede, Name, Mail, Land — Geburtsdatum und Anschrift leer (trägt er selbst ein)", kuA.anrede === "Herr" && kuA.email === mail("a") && kuA.land === "DE" && !kuA.geburtsdatum && !kuA.strasse, kuA);
  const vA = obj(zA?.verlauf) as any[];
  const CA = await import("../shared/fiaon-global-angebot-kapital-c-anfrage");
  ok("B1 Verlauf: angelegt, Prüfvorbehalt-Marke „an“ (EIN INSERT), keine Marke der Prüfung vor dem Auftrag, „Vom Office angelegt durch Prüf Daniel E578“",
    Array.isArray(vA) && vA.some((x) => x.was === C.KAPITAL_C_PRUEFUNG.intern.markeAn && x.pruefVorbehalt === true) && !vA.some((x) => x.was === CA.KAPITAL_C_ANFRAGE.intern.markeAn)
    && vA.some((x) => String(x.was).startsWith("Vom Office angelegt durch Prüf Daniel E578")), vA);
  const teil = (await sql`SELECT betrag_cents FROM fiaon_global_angebot_teile WHERE angebot_id = ${zA.id} AND nr = 1`) as any[];
  // Teil 1 wie bei jedem Angebot mit Fast-Track-Wahl (kapitalCHeuteCents) — die Wahl des Kunden setzt den Betrag bei der Unterschrift.
  ok("B1 Teil 1 angelegt (Betrag wie jedes Angebot mit Fast-Track-Wahl)", teil.length === 1 && Number(teil[0].betrag_cents) === C.kapitalCHeuteCents(C.kapitalCNeuesAngebotParameter(pA)), teil);
  const token = decodeURIComponent(r1.ok ? r1.link.split("/business/angebot/")[1] : "");
  const tp = A.angebotTokenPruefen(token);
  ok("B2 Link gültig (signiertes Token, Ref passt)", tp?.urteil === "gueltig" && tp.ref === (r1 as any).ref, tp);
  const l1 = await KS.kapitalCZeileFuerToken(token);
  ok("B2 Kundenseite öffnet das Angebot über den Link", "z" in l1 && String(l1.z.angebot_ref) === (r1 as any).ref, "fehler" in l1 ? l1.fehler : "");
  if ("z" in l1) {
    const sicht0 = (await KS.kapitalCKundenSicht(token, l1.z)).body as any;
    ok("B2 vor seinen Angaben: nur die Angaben fehlen (kein „wird vervollständigt“), Regler 100.000–300.000 da", sicht0.annahmeBereit === false && sicht0.angaben?.fehlen === true && sicht0.rahmen?.minUsd === 100_000 && sicht0.konditionen?.tonZusage === true,
      { bereit: sicht0.annahmeBereit, grund: sicht0.gesperrtGrund, rahmen: sicht0.rahmen?.minUsd });
    const nachher = await KS.kapitalCAngabenSpeichern(token, { vorname: "Prüf", nachname: "Mustermann-A", geburtsdatum: "1980-05-17", strasse: "Prüfweg 1", plz: "10115", ort: "Berlin", land: "DE" },
      { ip: "198.51.100.7", userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Safari/605.1.15", leitung: false });
    const b = nachher.body as any;
    // E-584: nach seinen Angaben unterschreibbar — Knopf „Prüfung starten“, Unternehmer-Satz über der Unterschrift, Vertrag ohne „zahlungspflichtig“.
    const { KAPITAL_KNOPF } = await import("../shared/fiaon-global-angebot-kapital");
    ok("B3 nach seinen Angaben: unterschreibbar (annahmeBereit, nichts fehlt) — Knopf „Prüfung starten“, Satz „Nehmen wir ihn an … nichts weiter tun“",
      nachher.status === 200 && b.annahmeBereit === true && b.gesperrtGrund === null && b.annahme?.knopf === "Prüfung starten" && b.annahme?.titel === "Prüfung starten"
      && String(b.annahme?.unterKnopf ?? "").includes("Nehmen wir ihn an, kommt Ihr Vertrag zustande — Sie müssen dann nichts weiter tun"),
      { status: nachher.status, bereit: b.annahmeBereit, grund: b.gesperrtGrund, knopf: b.annahme?.knopf, fehler: b.error });
    ok("B3 Unternehmer: Satz über der Unterschrift, Ziffer 1 im Vertrag, Ziffer 10 freiwillig, Ziffer 9 mit „Prüfung starten“",
      String(b.annahme?.gelesen ?? "").startsWith("Ich erteile diesen Auftrag als Unternehmer") && String(b.html ?? "").includes("als Unternehmer (§ 14 BGB)")
      && String(b.html ?? "").includes("freiwillig ein Widerrufsrecht") && String(b.html ?? "").includes("dem Knopf „Prüfung starten“") && !String(b.html ?? "").includes("als Verbraucher binnen"),
      { gelesen: b.annahme?.gelesen });
    ok("B3 nirgends „zahlungspflichtig“ (Seite, Annahme, Vertrag, Übersicht) — der alte Knopf bleibt für Verbraucher-Angebote unverändert",
      !/zahlungspflichtig/i.test(JSON.stringify({ seite: b.seite, annahme: b.annahme, html: b.html, uebersicht: b.uebersicht })) && KAPITAL_KNOPF === "Auftrag zahlungspflichtig erteilen");
    // B4 — die zweistufige Prüfung (E-550, Knopf „Prüfung starten“ ohne Unterschrift) mit der Einschätzung (E-570) und „Ergebnis melden“ —
    // an einem eigenen Angebot (Adresse z), denn das Angebot aus dem Office läuft mit Prüfvorbehalt.
    const KA = await import("../server/lib/fiaon-global-angebot-kapital-c-anfrage");
    const parE: any = { ...O.officeAngebotParameter({ ...(eingabe("z") as any) }, { kursUsdJeEur: 1.0733, kursDatum: berlinTag(-1), buerginAktiv: false, buerginStandAm: berlinTag(), team: [], selbstMaxUsd: 950_000 }), pruefAnfrage: true, unterschriftFrei: false };
    delete parE.pruefVorbehalt; delete parE.unternehmer;
    const eNeu: any = await KS.kapitalCAnlegen({ kunde: { art: "privat", anrede: "Herr", vorname: "Prüf", nachname: "Mustermann-Z", email: mail("z"), telefon: "+49 30 5550578", land: "DE" }, buergin: (S.verkaufEinstellung() as any).buergin, parameter: parE,
      gueltigBis: berlinTag(7) }, "Prüf B4");
    ok("B4 Angebot mit Prüfung vor dem Auftrag angelegt", eNeu?.ok === true, eNeu);
    const tokenE = eNeu?.ok ? A.angebotTokenErzeugen(eNeu.ref, berlinTag(7)) : "";
    await KS.kapitalCAngabenSpeichern(tokenE, { vorname: "Prüf", nachname: "Mustermann-Z", geburtsdatum: "1980-05-17", strasse: "Prüfweg 5", plz: "10115", ort: "Berlin", land: "DE" },
      { ip: "198.51.100.7", userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Safari/605.1.15", leitung: false });
    const lE = await KS.kapitalCZeileFuerToken(tokenE);
    const bE: any = "z" in lE ? (await KS.kapitalCKundenSicht(tokenE, lE.z)).body : {};
    const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Safari/605.1.15";
    const ein = await KA.kapitalCAnfrageEinreichen(tokenE, { laufzeitJahre: 10, llc: { wunsch: "Pruef Muster", alternative1: "", alternative2: "" }, fastTrack: true, rahmenUsd: 250_000, textHash: bE.textHash, falle: "" },
      { ip: "198.51.100.7", userAgent: UA, leitung: false } as any);
    const eb = ein.body as any;
    ok("B4 „Prüfung starten“ → 200, Stand „eingereicht“, Eingangsansicht", ein.status === 200 && eb.ok === true && eb.pruefAnfrage?.stand === "eingereicht" && /Ihre Angaben sind bei uns/.test(String(eb.pruefAnfrage?.eingang?.titel ?? "")),
      { status: ein.status, fehler: eb.error, stand: eb.pruefAnfrage?.stand });
    const warten = async <T>(f: () => Promise<T | null | undefined | false>, ms = 8000): Promise<T | null> => { const bis = Date.now() + ms; while (Date.now() < bis) { const r = await f(); if (r) return r as T; await new Promise((x) => setTimeout(x, 200)); } return null; };
    const refA = String(eNeu?.ref ?? "");
    const aufgabeA = await warten(async () => ((await sql`SELECT id, titel FROM fiaon_betreiber_todos WHERE schluessel = ${`global:${refA}:kapital-anfrage`}`) as any[])[0]);
    ok("B4 Aufgabe an Justin „… hat zur Prüfung eingereicht“ angelegt", !!aufgabeA && /zur Prüfung eingereicht/.test(String(aufgabeA.titel)), aufgabeA);
    const einsch = await warten(async () => { const [z] = await angeboteZu("z"); return (obj(z?.verlauf) as any[]).find((x) => /^Einschätzung vor der Prüfung/.test(String(x.was))); });
    ok("B4 Einschätzung aus dem Vorgespräch (E-570) auch bei „Prüfung starten“ — im Verlauf (Regel ohne KI im Prüfstand)", !!einsch && /Regel, ohne KI|KI/.test(String(einsch.was)), einsch);
    const beitrag = aufgabeA ? await warten(async () => ((await sql`SELECT text FROM fiaon_betreiber_todo_beitraege WHERE todo_id = ${aufgabeA.id} AND text LIKE ${"%EINSCHÄTZUNG%"}`.catch(() => [])) as any[])[0]) : null;
    ok("B4 Einschätzung hängt auch an der Aufgabe", !!beitrag, beitrag);
    const zF = (await angeboteZu("z"))[0];
    const fr = await KA.kapitalCAnfrageFreigeben(Number(zF.id), "Prüf Justin E578");
    ok("B4 „Freigeben“ → ok, die Unterschrift ist offen (Stufe 2)", fr.ok === true, fr);
    const l2 = await KS.kapitalCZeileFuerToken(tokenE);
    const s2 = "z" in l2 ? ((await KS.kapitalCKundenSicht(tokenE, l2.z)).body as any) : {};
    ok("B4 nach der Freigabe: Stand „freigegeben“, Knopf mit „zahlungspflichtig“ (§ 312j BGB) für den Auftrag", s2.pruefAnfrage?.stand === "freigegeben" && JSON.stringify(s2).includes(KAPITAL_KNOPF),
      { stand: s2.pruefAnfrage?.stand });
    const PV = await import("../server/lib/fiaon-global-pruef-vorgespraech");
    const SV = await import("../shared/fiaon-global-pruef-vorgespraech");
    const gp = await PV.gespraechsperson();
    if (gp && !gp.istGruender) {
      const melden = await warten(async () => ((await sql`SELECT zustaendig_agent_id, titel, text FROM fiaon_betreiber_todos WHERE schluessel = ${SV.ergebnisSchluessel(refA)}`) as any[])[0]);
      ok(`B4 Auftrag „Ergebnis melden“ an die Gesprächsperson (${gp.name}): „ist freigegeben — heute anrufen“, er unterschreibt noch selbst`, !!melden && Number(melden.zustaendig_agent_id) === gp.id
        && /ist freigegeben — heute anrufen/.test(String(melden.titel)) && /unterschreiben dort/.test(String(melden.text)), melden);
    } else {
      logOrig(`  —     B4 „Ergebnis melden“: im Prüfstand führt ${gp ? "der Gründer" : "niemand"} die Gespräche — kein Auftrag erwartet (wie E-570).`);
      const melden = ((await sql`SELECT id FROM fiaon_betreiber_todos WHERE schluessel = ${SV.ergebnisSchluessel(refA)}`) as any[])[0];
      ok("B4 ohne Gesprächsperson (oder Gründer): kein Auftrag „Ergebnis melden“", !melden, melden);
    }
  }

  // ═════════════════════════════════════════════════════════════════════════
  titel("C  Kein zweites Angebot — und die Sperren des Honorarrechners");
  const r2 = await L.officeAngebotAnlegen(kA, eingabe("a", { vonUsd: 50_000, bisUsd: 500_000, gewaehltUsd: 200_000, email: mail("a").toUpperCase() }), AGENT);
  const nachZweitem = await angeboteZu("a");
  ok("C1 zweiter Klick (andere Angaben, Mail groß geschrieben): kein zweites, Link des offenen zurück, Hinweis", r2.ok && r2.neu === false && r2.ref === (r1 as any).ref && nachZweitem.length === 1
    && /kein zweites/i.test(r2.hinweis) && A.angebotTokenPruefen(decodeURIComponent(r2.link.split("/business/angebot/")[1]))?.ref === (r1 as any).ref, { r2, anzahl: nachZweitem.length });
  ok("C1 der Rahmen des offenen bleibt (100.000–300.000), Verlauf sagt „erneut gedrückt“", obj(nachZweitem[0].parameter).rahmenWahl?.minUsd === 100_000
    && (obj(nachZweitem[0].verlauf) as any[]).some((x) => /erneut gedrückt/.test(String(x.was))));
  const gleichzeitig = await Promise.all([L.officeAngebotAnlegen(kA, eingabe("a"), AGENT), L.officeAngebotAnlegen(kA, eingabe("a"), AGENT)]);
  ok("C1 Doppelklick auf ein offenes: weiter genau ein Angebot zur Adresse", (await angeboteZu("a")).length === 1 && gleichzeitig.every((g) => g.ok ? g.neu === false : g.status === 409), gleichzeitig.map((g) => g.ok ? "ok" : g.status));
  const kI = await karte("i");
  const doppelt = await Promise.all([L.officeAngebotAnlegen(kI, eingabe("i"), AGENT), L.officeAngebotAnlegen(kI, eingabe("i"), AGENT)]);
  ok("C1 Doppelklick auf eine neue Adresse: genau EIN Angebot entsteht (der zweite Klick wartet nicht doppelt)", (await angeboteZu("i")).length === 1 && doppelt.filter((g) => g.ok && g.neu).length === 1, doppelt.map((g) => g.ok ? (g.neu ? "neu" : "schon") : g.status));

  // eingereicht (Prüfvorbehalt, unterschrieben)
  const kB = await karte("b");
  const rB = await L.officeAngebotAnlegen(kB, eingabe("b"), AGENT);
  await sql`UPDATE fiaon_global_angebote SET status = 'eingereicht' WHERE lower(kunde->>'email') = ${mail("b")}`;
  const rB2 = await L.officeAngebotAnlegen(kB, eingabe("b"), AGENT);
  ok("C2 eingereichter Auftrag: 409, kein neues Angebot", rB.ok && !rB2.ok && rB2.status === 409 && /zur Prüfung/.test(rB2.error) && (await angeboteZu("b")).length === 1, rB2);
  // angenommen (jede Fassung)
  const kC = await karte("c");
  await sql`INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, status, gueltig_bis, erstellt_von)
            VALUES ('FIAON-IA-Q578C1', 'IA-KAPITAL-2026-10-27-C', ${sql.json({ art: "privat", vorname: "Prüf", nachname: "C", email: mail("c") })}, ${sql.json({})}, ${sql.json({ name: "Prüf" })}, 'angenommen', ${berlinTag(3)}, 'Prüfstand')`;
  const rC = await L.officeAngebotAnlegen(kC, eingabe("c"), AGENT);
  ok("C3 angenommener Auftrag: 409 „mit Justin klären“, kein neues Angebot", !rC.ok && rC.status === 409 && /angenommenen Auftrag FIAON-IA-Q578C1/.test(rC.error) && (await angeboteZu("c")).length === 1, rC);
  // Global-Akte
  const kD = await karte("d");
  let akteDa = true;
  try {
    await sql`INSERT INTO fiaon_global_auftraege (ref, paket_key, land, firma, ansprechpartner, bestaetigungen, vertrag_version, status, email)
              VALUES ('FIAON-Q578D-TEST', 'global_individuell', 'DE', ${sql.json({ name: "Q578 Prüf D GmbH" })}, ${sql.json({ name: "Prüf D", email: mail("d") })}, ${sql.json({})}, 'pruef', 'offen', ${mail("d")})`;
  } catch (x) { akteDa = false; logOrig(`  (Akte nicht anlegbar: ${String(x).slice(0, 160)})`); }
  const rD = await L.officeAngebotAnlegen(kD, eingabe("d"), AGENT);
  ok("C4 Global-Akte zur Adresse: 409, kein Angebot", akteDa && !rD.ok && rD.status === 409 && /Global-Akte FIAON-Q578D-TEST/.test(rD.error) && (await angeboteZu("d")).length === 0, rD);
  // abgelehnt nach Prüfung / verfallen
  const kE = await karte("e");
  await sql`INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, status, gueltig_bis, erstellt_von, schalter)
            VALUES ('FIAON-IA-Q578E1', 'IA-KAPITAL-2026-10-27-C', ${sql.json({ art: "privat", vorname: "Prüf", nachname: "E", email: mail("e") })}, ${sql.json({})}, ${sql.json({ name: "Prüf" })}, 'zurueckgezogen', ${berlinTag(3)}, 'Prüfstand',
                    ${sql.json({ pruefung: { eingereichtAm: "2026-12-01T10:00:00.000Z", bindungBis: "2026-12-08", ergebnis: "abgelehnt" } })})`;
  const rE = await L.officeAngebotAnlegen(kE, eingabe("e"), AGENT);
  ok("C5 nach Prüfung abgelehnt: 409 „nur nach Justins Entscheidung“, kein Angebot", !rE.ok && rE.status === 409 && /abgelehnt/.test(rE.error) && /Justins Entscheidung/.test(rE.error) && (await angeboteZu("e")).length === 1, rE);
  const kF = await karte("f");
  await sql`INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, status, gueltig_bis, erstellt_von, schalter)
            VALUES ('FIAON-IA-Q578F1', 'IA-KAPITAL-2026-10-27-C', ${sql.json({ art: "privat", vorname: "Prüf", nachname: "F", email: mail("f") })}, ${sql.json({})}, ${sql.json({ name: "Prüf" })}, 'zurueckgezogen', ${berlinTag(3)}, 'Prüfstand',
                    ${sql.json({ pruefung: { eingereichtAm: "2026-12-01T10:00:00.000Z", bindungBis: "2026-12-08", ergebnis: "verfallen" } })})`;
  const rF = await L.officeAngebotAnlegen(kF, eingabe("f"), AGENT);
  ok("C6 verfallener Auftrag: 409 „verfallen“, kein Angebot", !rF.ok && rF.status === 409 && /verfallen/.test(rF.error) && (await angeboteZu("f")).length === 1, rF);
  // ein abgelaufenes offenes Angebot sperrt nicht (wie der Honorarrechner)
  const kG = await karte("g");
  await sql`INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, status, gueltig_bis, erstellt_von)
            VALUES ('FIAON-IA-Q578G1', 'IA-KAPITAL-2026-10-27-C', ${sql.json({ art: "privat", vorname: "Prüf", nachname: "G", email: mail("g") })}, ${sql.json({})}, ${sql.json({ name: "Prüf" })}, 'offen', ${berlinTag(-2)}, 'Prüfstand')`;
  const rG = await L.officeAngebotAnlegen(kG, eingabe("g", { land: "AT", bundesstaat: "Wyoming" }), AGENT);
  const gZeilen = await angeboteZu("g");
  ok("C7 abgelaufenes Angebot sperrt nicht; Österreich (E-576) und Wyoming gehen", rG.ok && rG.neu === true && gZeilen.length === 2 && obj(gZeilen[1].kunde).land === "AT" && obj(gZeilen[1].parameter).bundesstaat === "Wyoming", rG);

  // ═════════════════════════════════════════════════════════════════════════
  titel("D  Keine Kundenmail · Meldung an Justin · Karte · Sperren der Einstellung · Eingabefehler");
  await new Promise((r) => setTimeout(r, 400));
  // E-584: Nach „Prüfung starten“ (B4) geht automatisch die Eingangsbestätigung an den Kunden (E-550) — sie zählt hier nicht als Mail
  // „beim Anlegen“; dafür muss es genau eine sein.
  const mailLogNach = Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_mail_log WHERE empfaenger LIKE ${`%@${M}.invalid`} AND event IS DISTINCT FROM 'global_kapital_c_anfrage_eingang'`) as any[])[0].n);
  const eingangMails = Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_mail_log WHERE empfaenger = ${mail("z")} AND event = 'global_kapital_c_anfrage_eingang'`) as any[])[0].n);
  ok("D1 nach „Prüfung starten“: genau eine Eingangsbestätigung an den Kunden (E-550, automatisch)", eingangMails === 1, eingangMails);
  // Ein Versand an den Kunden hätte ihn als Empfänger („to“) — die Meldung an Justin nennt seine Adresse nur im Text.
  const anKunde = netz.filter((n) => /"to"\s*:\s*\[\s*\{\s*"email"\s*:\s*"[^"]*@q578\.invalid"/.test(n.body) || /@q578\.invalid/.test(n.url));
  ok("D1 keine Mail an den Kunden (Mailprotokoll leer, kein Netzaufruf an seine Adresse)", mailLogNach === mailLogVorher && anKunde.length === 0, { mailLogVorher, mailLogNach, anKunde: anKunde.map((n) => n.url) });
  ok("D2 Meldung an Justin versucht (ohne Brevo-Schlüssel: ehrliche Warnung)", warnungen.some((w) => w.includes("Meldung an js@fiaon.com")), warnungen.slice(-3));
  const logA = (await sql`SELECT art, ergebnis, notiz, agent_id FROM fiaon_firmen_log WHERE firma_id = ${kA}`) as any[];
  const kartenStand = ((await sql`SELECT zustaendig_agent_id FROM fiaon_firmen_leads WHERE id = ${kA}`) as any[])[0];
  ok("D3 Karte: genau eine Zeile „angebot“ (art global) mit Ref — der zweite Klick schreibt keine; zuständig gesetzt",
    logA.filter((l) => l.art === "global" && l.ergebnis === "angebot").length === 1 && String(logA.find((l) => l.ergebnis === "angebot")?.notiz).includes((r1 as any).ref) && Number(kartenStand?.zustaendig_agent_id) === AG, logA);
  const kH = await karte("h");
  const aus = await L.officeAngebotAnlegen(kH, eingabe("h"), AGENT, S.verkaufEinstellungAus(JSON.stringify({ ...EINSTELLUNG, an: false })));
  const ohneB = await L.officeAngebotAnlegen(kH, eingabe("h"), AGENT, S.verkaufEinstellungAus(JSON.stringify({ ...EINSTELLUNG, buerginRegister: "" })));
  ok("D4 Notschalter aus bzw. Bürgin fehlt: 503, nichts angelegt", !aus.ok && aus.status === 503 && !ohneB.ok && ohneB.status === 503 && /Bürgin/.test(ohneB.error) && (await angeboteZu("h")).length === 0, { aus, ohneB });
  const kaputt = await L.officeAngebotAnlegen(kH, eingabe("h", { gewaehltUsd: 400_000 }), AGENT);
  const unbekannt = await L.officeAngebotAnlegen(999_999_999, eingabe("h"), AGENT);
  ok("D5 Eingabefehler: 400 mit Feld, nichts angelegt; unbekannte Karte: 404", !kaputt.ok && kaputt.status === 400 && kaputt.feld === "rahmen" && !unbekannt.ok && unbekannt.status === 404 && (await angeboteZu("h")).length === 0, { kaputt, unbekannt });

  // ═════════════════════════════════════════════════════════════════════════
  titel("E  Wand, Route, Seite — und der Honorarrechner nutzt dieselbe Suche");
  const lage = async (x: string) => (await S.verkaufAdresseLage(mail(x)))?.art ?? null;
  ok("E1 verkaufAdresseLage: offen, eingereicht, angenommen, Akte, geprüft (abgelehnt/verfallen), nichts", (await lage("a")) === "offen" && (await lage("b")) === "eingereicht" && (await lage("c")) === "angenommen"
    && (await lage("d")) === (akteDa ? "akte" : null) && (await lage("e")) === "geprueft" && (await lage("f")) === "geprueft" && (await lage("h")) === null);
  const lF = await S.verkaufAdresseLage(mail("f"));
  ok("E1 Grund-Satz für Justin wie bisher (verfallen)", lF?.art === "geprueft" && S.verkaufGeprueftSatz(lF) === "ist der Kapital-Auftrag FIAON-IA-Q578F1 verfallen (nicht rechtzeitig angenommen)", lF);
  // Der Honorarrechner (echter Weg, Siegel 5 s alt): zur Adresse des offenen Angebots kein zweites — „Link per E-Mail“ wie seit E-553.
  const vor = (await angeboteZu("a")).length;
  const hr = await S.verkaufStarten({ sprache: "de", interessen: ["kapital"], usd: 150_000, land: "DE", anrede: "Herr", vorname: "Prüf", nachname: "Mustermann-A", email: mail("a"), telefon: "+49 30 5550578", siegel: S.verkaufSiegel(Date.now() - 5_000) },
    { ip: "198.51.100.8", userAgent: "Mozilla/5.0 Prüfstand" });
  ok("E2 Honorarrechner zur selben Adresse: „mail“ (Link an die Adresse), kein zweites Angebot — Suche nach dem Umbau unverändert", hr.status === 200 && (hr.body as any).art === "mail" && (await angeboteZu("a")).length === vor, hr);
  // Wer darf? Dieselbe Wand wie /agent/global/angebote (angeboteDarf) — mit einer nachgebauten Anfrage ohne Cookies.
  let wandGeprueft = false;
  try {
    const W = await import("../server/routes/fiaon-global-bereich");
    const req = (rolle: string) => ({ agent: { id: AG, name: AGENT.name, rolle }, cookies: {}, headers: {} }) as any;
    const [alt] = (await sql`SELECT value FROM fiaon_settings WHERE key = 'global_zustaendig_agent_id'`) as any[];
    await sql`DELETE FROM fiaon_settings WHERE key = 'global_zustaendig_agent_id'`;
    const mitarbeiter = await W.angeboteDarf(req("mitarbeiter"));
    const leitung = await W.angeboteDarf(req("vertriebsleiter"));
    await sql`INSERT INTO fiaon_settings (key, value) VALUES ('global_zustaendig_agent_id', ${String(AG)})`;
    const eingestellt = await W.angeboteDarf(req("mitarbeiter"));
    await sql`DELETE FROM fiaon_settings WHERE key = 'global_zustaendig_agent_id'`;
    if (alt) await sql`INSERT INTO fiaon_settings (key, value) VALUES ('global_zustaendig_agent_id', ${String(alt.value)})`;
    wandGeprueft = true;
    ok("E3 angeboteDarf: Mitarbeiter ohne Einstellung nein, Vertriebsleitung ja, eingestellte Global-Person ja", mitarbeiter === false && leitung === true && eingestellt === true, { mitarbeiter, leitung, eingestellt });
  } catch (x) { ok("E3 angeboteDarf ließ sich laden", wandGeprueft, String(x).slice(0, 300)); }
  const route = ohneKommentare(lies("server/routes/fiaon-firmen.ts"));
  const post = route.split('router.post("/agent/firmen/:id/angebot"')[1]?.split("\n});\n")[0] ?? "";
  const get = route.split('router.get("/agent/firmen/angebot/einstellung"')[1]?.split("\n});\n")[0] ?? "";
  ok("E4 Route POST: requireAgent, erst angeboteDarf (403), dann Ansicht (403), dann officeAngebotAnlegen", /requireAgent/.test(post) && post.indexOf("angeboteDarf(req)") > 0
    && post.indexOf("angeboteDarf(req)") < post.indexOf("req.agent?.ansicht") && post.indexOf("req.agent?.ansicht") < post.indexOf("officeAngebotAnlegen(") && (post.match(/status\(403\)/g) ?? []).length === 2);
  ok("E4 Route GET einstellung: ohne Recht 200 mit darf:false (Knopf aus)", /if \(!\(await angeboteDarf\(req\)\)\) return res\.json\(\{ ok: true, darf: false \}\);/.test(get));
  const lib = ohneKommentare(lies("server/lib/fiaon-global-angebot-office.ts"));
  // E-597 (18.12.2026): Das ANLEGEN schickt weiter nichts — die Prüf-Mail geht nur mit dem eigenen Knopf (officeAngebotMailSenden, Prüfstand e597).
  const anlegenTeil = lib.slice(lib.indexOf("export async function officeAngebotAnlegen"), lib.indexOf("export async function officeAngebotMailSenden"));
  ok("E5 Anlegen schickt dem Kunden nichts (kein freitextSenden/verkaufKundenMail/Gmail), nur die Meldung an Justin", anlegenTeil.length > 500 && !/freitextSenden|verkaufKundenMail|neueMailSenden|globalMailSenden|eigeneMailSenden/.test(anlegenTeil) && /verkaufMeldungMailen\(/.test(anlegenTeil));
  const seite = ohneKommentare(lies("client/src/pages/agent/firmen.tsx"));
  const klappe = ohneKommentare(lies("client/src/pages/agent/firmen-angebot.tsx"));
  ok("E6 Seite: Knopf „Persönliches Angebot erstellen“ nur mit darf, Honorarrechner bleibt (kleiner), Klappe je Karte", /\{paEinst\?\.darf && \(\s*<button[^>]*fk-pa-knopf/.test(seite) && seite.includes("Persönliches Angebot erstellen")
    && />Honorarrechner-Link kopieren<\/button>/.test(seite) && /<FirmenAngebot key=\{aktiv\.id\}/.test(seite));
  ok("E6 Klappe: Link kopieren, Seite öffnen, WhatsApp- und Mail-Text, ruft POST …/angebot", ["Link kopieren", "Seite öffnen", "WhatsApp-Text kopieren", "Mail-Text kopieren"].every((t) => klappe.includes(`>${t}<`)) && /\/api\/fiaon\/agent\/firmen\/\$\{firma\.id\}\/angebot/.test(klappe));
  const texte = Array.from((seite + "\n" + klappe).matchAll(/"([^"\n]{12,})"|`([^`\n]{12,})`|>([^<>{}\n]{12,})</g)).map((m) => m[1] ?? m[2] ?? m[3] ?? "");
  for (const [w, was] of [[/\bbis zu\b/i, "„bis zu“"], [/Festpreis|Einmalpreis/i, "Festpreis"], [/garantiert|Garantie/i, "Garantie"], [/keine Zusage|unverbindlich/i, "Angst-Satz"], [/(Bank|Institut) entscheidet|entscheidet allein/i, "Bank-Satz"], [/kostenlos|\bBeratung/i, "kostenlos/Beratung"]] as const) {
    ok(`E7 Office-Texte (Cockpit + Klappe) ohne ${was}`, !texte.some((t) => w.test(t)), texte.filter((t) => w.test(t)));
  }
  const css = lies("client/src/styles/office-firmen.css");
  const cssPa = css.slice(css.indexOf("E-578 (17.12.2026)"));
  ok("E8 Stil der neuen Klappe ohne Blau (E-567), Knöpfe ≥ 44 px", cssPa.length > 500 && !/#288DFA|#7eb4ff|#9fc4ff|rgba\(40,\s*141,\s*250|rgba\(126,\s*180,\s*255/i.test(cssPa) && /min-height: 44px/.test(cssPa));
  const rund = lies("client/src/pages/agent/rundgaenge.ts").split("export const RUNDGANG_FIRMEN: RundgangSchritt[] = [")[1]?.split("\n];\n")[0] ?? "";
  ok("E9 Rundgang „Firmenkunden“ erklärt den Knopf; Österreich nicht mehr „persönlich von Justin“", rund.includes("„Persönliches Angebot erstellen“") && !/Alle anderen \(Österreich/.test(rund) && /Österreich gilt seit dem 16\.12\. wie alle Klienten/.test(rund));

  await aufraeumen();
  logOrig(`\n${fehler ? `ROT: ${fehler} Prüfung(en) fehlgeschlagen, ${gut} grün` : `GRÜN: alle ${gut} Prüfungen bestanden`}`);
}

main().catch((e) => { fehler++; logOrig("ABBRUCH:", e); }).finally(async () => {
  await new Promise((r) => setTimeout(r, 500));
  await sql.end({ timeout: 5 }).catch(() => {});
  const { sqlPool } = await import("../server/lib/db-pool").catch(() => ({ sqlPool: null as any }));
  await sqlPool?.end?.({ timeout: 5 }).catch(() => {});
  process.exit(fehler ? 1 : 0);
});
