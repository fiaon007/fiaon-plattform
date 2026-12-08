// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: STATIONEN-EDITOR DES GLOBAL-FAHRPLANS (22.10.2026)
//
// Rein — keine Datenbank, kein Netz. Prüft:
//   1  FAHRPLAN    D-U-N-S nach dem Konto, vor den Karten; Status „beantragt“; jede Station mit Feldern bekannt
//   2  FORMATE     EIN, ITIN (IRS-Gruppen), D-U-N-S, US-Telefon E.164 — gut und schlecht
//   3  PRÜFUNG     stationWertePruefen: fremde Felder, Zukunft, Leeren, Grund vs. plus, Anbietername
//   4  KUNDENSICHT globalPlusFuerKunde: keine verschlüsselte ITIN, kein Institut, kein Anbieter; Maske
//   5  ITIN        encryptSecret/decryptSecret: Rundweg, nie Klartext im JSON
//   6  WORTWAHL    Verlauf- und Anzeigesätze de/en durch die Wände
//   7  VERDRAHTUNG Migration 123 = Laufzeit, Routen (Chef, Office, Kunde), Portal zeigt Werte, Kapital für Kunden
//   8  GEGENPROBE  jede Wand schlägt an
//   9  BANKVERBINDUNG (E-553)  Routing (ABA-Prüfsumme), SWIFT, Kontonummer, Anbieter-Wand frei für die eigene Bank,
//                  Kundenwand (nur Maske), Teamsicht, Zeilen-Reihenfolge, Verlaufssatz, Verschlüsselung, Routen, Portal, Editor
//                  — nur erfundene Musterdaten (MUSTER LLC); 011000015 ist die öffentliche Testnummer der Federal Reserve.
//
//   env -i HOME=$HOME PATH=$PATH npx tsx scripts/pruef-global-stationen.ts     (Exit 1 bei ROT)
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import path from "node:path";

for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY"]) if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt.`); process.exit(3); }
process.env.DATABASE_URL = "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank";
const netz: string[] = [];
globalThis.fetch = (async (input: any) => { netz.push(String(input?.url ?? input)); throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

const S = await import("../shared/fiaon-global-stationen");
const M = await import("../shared/fiaon-global-mandat");
const { wandPruefen } = await import("../shared/fiaon-wortverbote");
const { GLOBAL_SCHAERFER, globalWortPruefenEn } = await import("../shared/fiaon-global-wortregeln");

const WURZEL = path.resolve(import.meta.dirname ?? ".", "..");
const datei = (p: string) => readFileSync(path.join(WURZEL, p), "utf8");
let gut = 0; const rot: string[] = [];
function ok(bed: boolean, text: string, fund = ""): void { if (bed) { gut++; return; } rot.push(text); console.log(`  ROT   ${text}${fund ? `  →  ${fund}` : ""}`); }
const gleich = (ist: unknown, soll: unknown, text: string) => ok(JSON.stringify(ist) === JSON.stringify(soll), text, `ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`);
const abschnitt = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 70 - t.length))}`);
const HEUTE = "2026-10-22";

// ═══ 1 FAHRPLAN ═══════════════════════════════════════════════════════════════
abschnitt("1 Fahrplan");
const keys = M.GLOBAL_FAHRPLAN.map((s) => s.schluessel);
ok(keys.includes("duns") && keys.indexOf("duns") === keys.indexOf("konto") + 1 && keys.indexOf("duns") < keys.indexOf("karte_1"), "D-U-N-S steht nach dem Konto, vor den Karten", keys.join(","));
ok(new Set(keys).size === keys.length, "kein Schlüssel doppelt");
gleich(M.GLOBAL_SCHRITT_STATUS, ["offen", "in_arbeit", "beantragt", "erledigt", "entfaellt"], "Status inkl. „beantragt“");
ok(M.globalSchrittStatus("beantragt") === "beantragt" && M.globalSchrittStatus("quatsch") === null, "globalSchrittStatus kennt „beantragt“, sonst null");
for (const k of Object.keys(S.GLOBAL_STATION_FELDER)) ok(keys.includes(k), `Felder gehören zu einer echten Station: ${k}`);
for (const k of Object.keys(S.GLOBAL_STATION_KAPITAL)) ok(keys.includes(k), `Kapital-Station existiert: ${k}`);
for (const k of ["eingetragen", "agent", "adresse", "ein", "itin", "konto", "duns"]) ok((S.GLOBAL_STATION_FELDER[k] ?? []).length > 0, `${k}: hat eigene Felder`);
for (const [k, art] of Object.entries(S.GLOBAL_STATION_DOKUMENT)) ok(keys.includes(k) && /^[a-z_]+$/.test(art), `Dokument zur Station ${k}: ${art}`);
const alleFelder = Object.values(S.GLOBAL_STATION_FELDER).flat();
gleich(alleFelder.filter((f) => f.intern).map((f) => f.feld).sort(), ["kontaktAdresse", "kontaktEmail", "kontaktRolle", "kontaktTelefon", "kontoInstitut", "registeredAgent"], "intern: Kontoinstitut, Anbieter des Agents und die vertraulichen Angaben der Kontaktperson");
for (const f of ["kontaktAdresse", "kontaktEmail", "kontaktTelefon", "kontaktRolle"]) ok(!(S.GLOBAL_PLUS_KUNDE as readonly string[]).includes(f), `E-424: ${f} geht nie ans Portal (vertraulich)`);

// ═══ 2 FORMATE ═══════════════════════════════════════════════════════════════
abschnitt("2 Formate");
gleich(S.stationEin("123456789"), "12-3456789", "EIN aus neun Ziffern");
gleich(S.stationEin(" 12-3456789 "), "12-3456789", "EIN mit Strich");
for (const x of ["12345678", "1234567890", "00-1234567", "", "ab-cdefghi"]) ok(S.stationEin(x) === null, `EIN abgelehnt: „${x}“`);
gleich(S.stationItin("912-70-1234"), "912-70-1234", "ITIN 9XX-70-XXXX");
gleich(S.stationItin("900501234"), "900-50-1234", "ITIN ohne Striche");
for (const g of ["50", "65", "70", "88", "90", "92", "94", "99"]) ok(S.stationItin(`912${g}1234`) !== null, `ITIN-Gruppe ${g} erlaubt`);
for (const x of ["812-70-1234", "912-66-1234", "912-89-1234", "912-93-1234", "912-49-1234", "91270123", "9127012345"]) ok(S.stationItin(x) === null, `ITIN abgelehnt: ${x}`);
gleich(S.stationItinMaske("1234"), "•••-••-1234", "Maske aus vier Ziffern");
ok(S.stationItinMaske("123") === null && S.stationItinMaske(null) === null, "Maske nur mit vier Ziffern");
gleich(S.stationDuns("123456789"), "12-345-6789", "D-U-N-S formatiert");
for (const x of ["000000000", "12345678", "1234567890"]) ok(S.stationDuns(x) === null, `D-U-N-S abgelehnt: ${x}`);
gleich(S.stationTelefon("(307) 555-0148"), "+13075550148", "Telefon (307) 555-0148 → E.164");
gleich(S.stationTelefon("+1 307 555 0148"), "+13075550148", "Telefon +1 … → E.164");
gleich(S.stationTelefon("13075550148"), "+13075550148", "Telefon mit 1 vorne");
for (const x of ["+49 30 1234567", "107 555 0148", "307 155 0148", "555-0148"]) ok(S.stationTelefon(x) === null, `Telefon abgelehnt: ${x}`);
gleich(S.stationTelefonText("+13075550148"), "+1 307 555 0148", "Anzeige +1 307 555 0148");

// ═══ 3 PRÜFUNG ═══════════════════════════════════════════════════════════════
abschnitt("3 Prüfung");
const p1 = S.stationWertePruefen("ein", { ein: "123456789", einBriefAm: "2026-09-16" }, HEUTE);
gleich(p1, { ok: true, werte: { grund: {}, plus: { ein: "12-3456789", einBriefAm: "2026-09-16" } } }, "EIN + Datum → plus, formatiert");
ok(!S.stationWertePruefen("ein", { ein: "123" }, HEUTE).ok, "falsche EIN → Fehler");
gleich((S.stationWertePruefen("ein", { ein: "123" }, HEUTE) as any).feld, "ein", "Fehler nennt das Feld");
ok(!S.stationWertePruefen("ein", { einBriefAm: "2026-10-23" }, HEUTE).ok, "Datum in der Zukunft → Fehler");
ok(!S.stationWertePruefen("ein", { einBriefAm: "2027-02-29" }, HEUTE).ok, "kein Kalendertag → Fehler");
ok(!S.stationWertePruefen("ein", { duns: "123456789" }, HEUTE).ok, "fremdes Feld an einer Station → Fehler");
gleich(S.stationWertePruefen("ein", { ein: "" }, HEUTE), { ok: true, werte: { grund: {}, plus: { ein: null } } }, "leer = leeren");
const p2 = S.stationWertePruefen("eingetragen", { name: "  Muster   LLC ", form: "llc", bundesstaat: "wy", gegruendetAm: "2026-09-02", aktenzeichen: "2026-001" }, HEUTE);
gleich(p2, { ok: true, werte: { grund: { name: "Muster LLC", form: "LLC", bundesstaat: "WY", gegruendetAm: "2026-09-02" }, plus: { aktenzeichen: "2026-001" } } }, "Gesellschaft: Grunddaten in grund, File Number in plus");
ok(!S.stationWertePruefen("eingetragen", { form: "GmbH" }, HEUTE).ok && !S.stationWertePruefen("eingetragen", { bundesstaat: "Wyoming" }, HEUTE).ok, "Form und Staat nur aus der Liste");
ok(!S.stationWertePruefen("agent", { agentAdresse: "Northwest Registered Agent\n30 N Gould St\nSheridan, WY 82801" }, HEUTE).ok, "Anbietername in der Adresse → Fehler");
ok(S.stationWertePruefen("agent", { registeredAgent: "Northwest Registered Agent" }, HEUTE).ok, "Anbieter im INTERNEN Feld erlaubt");
gleich(S.stationWertePruefen("agent", { agentAdresse: " 30 N Gould St \r\n\r\n Sheridan,   WY 82801 " }, HEUTE), { ok: true, werte: { grund: {}, plus: { agentAdresse: "30 N Gould St\nSheridan, WY 82801" } } }, "Adresse: Zeilen bleiben, Leerraum fällt");
ok(!S.stationWertePruefen("adresse", { usAdresse: "abc" }, HEUTE).ok, "zu kurze Adresse → Fehler");
gleich(S.stationWertePruefen("itin", { itin: "912 70 1234" }, HEUTE), { ok: true, werte: { grund: {}, plus: { itin: "912-70-1234" } } }, "ITIN formatiert (Klartext nur bis zum Server)");
gleich(S.stationWertePruefen("duns", { duns: "123456789" }, HEUTE), { ok: true, werte: { grund: {}, plus: { duns: "12-345-6789" } } }, "D-U-N-S → plus");
gleich(S.stationWertePruefen("adresse", { usTelefon: "(307) 555-0148" }, HEUTE), { ok: true, werte: { grund: {}, plus: { usTelefon: "+13075550148" } } }, "Telefon → E.164");
gleich(S.stationWertePruefen("operating_agreement", {}, HEUTE), { ok: true, werte: { grund: {}, plus: {} } }, "Station ohne Felder: nichts");

// ═══ 3b KONTAKTPERSON (E-424) UND EIN PER FAX ════════════════════════════════
abschnitt("3b Kontaktperson (E-424) und EIN per Fax");
gleich(S.stationTelefonInt("+41 79 123 45 67"), "+41791234567", "internationale Nummer → E.164");
gleich(S.stationTelefonInt("0041 79 123 45 67"), "+41791234567", "00 statt + erlaubt");
for (const x of ["079 123 45 67", "+0 123", "+1234567", ""]) ok(S.stationTelefonInt(x) === null, `ohne Landesvorwahl/zu kurz abgelehnt: „${x}“`);
gleich(S.stationWertePruefen("agent", { kontaktperson: "Erika Muster", kontaktRolle: "inhaber", kontaktEmail: " Erika@Example.com ", kontaktTelefon: "+41 79 123 45 67" }, HEUTE),
  { ok: true, werte: { grund: {}, plus: { kontaktperson: "Erika Muster", kontaktRolle: "inhaber", kontaktEmail: "erika@example.com", kontaktTelefon: "+41791234567" } } }, "Kontaktperson mit Rolle, E-Mail, Telefon");
ok(!S.stationWertePruefen("agent", { kontaktRolle: "fiaon" }, HEUTE).ok && !S.stationWertePruefen("agent", { kontaktEmail: "kein-at" }, HEUTE).ok, "Rolle nur aus der Liste, E-Mail geprüft");
ok(S.stationKontaktWarnungen("PO Box 12\nZürich", "").length === 1, "Warnung: Postfach");
ok(S.stationKontaktWarnungen("Regus Virtual Office, Bahnhofstr. 1", "").length >= 1, "Warnung: virtuelles Büro");
ok(S.stationKontaktWarnungen("30 N Gould St, Ste R\nSheridan", "30 N Gould St, Ste R\nSheridan, WY 82801").length >= 1, "Warnung: Adresse des Registered Agent");
gleich(S.stationKontaktWarnungen("Seestrasse 4\n8001 Zürich", "30 N Gould St"), [], "eine Wohnanschrift: keine Warnung");
gleich([S.stationStatusName("ein", "in_arbeit"), S.stationStatusName("ein", "beantragt"), S.stationStatusName("ein", "erledigt")], ["SS-4 zur Unterschrift", "Eingereicht (Fax)", "EIN erteilt"], "EIN per Fax: drei eigene Status-Namen");
ok(S.stationStatusName("ein", "offen") === null && S.stationStatusName("itin", "beantragt") === null, "sonst gilt der allgemeine Name");
ok(S.GLOBAL_STATION_UNTERSCHRIFT.ein?.pflichtKey === "irs_ss4", "SS-4 an der EIN ist das Formular irs_ss4");
ok(!/designee/i.test(S.GLOBAL_STATION_UNTERSCHRIFT.ein?.titel ?? ""), "SS-4-Feld an der EIN neutral — dort liegt auch das SS-4 vom Registered Agent (ohne Designee)");
{
  const g = await import("../shared/fiaon-global");
  ok(/Inhaber/.test(g.GLOBAL_AGENT.de.kontakt) && !/übernehmen wir das für Sie/.test(g.GLOBAL_AGENT.de.kontakt), "Kundensatz aus GLOBAL_AGENT (E-424): der Inhaber, nicht FIAON");
  const portalQuelle = datei("client/src/pages/global-portal.tsx");
  // E-452: der Satz passt zum Bundesstaat — Wyoming (oder ohne Staat) = GLOBAL_AGENT, sonst ohne fremde Rechtslage.
  ok(/globalAgentKontakt\(s, g\.bundesstaat\)/.test(portalQuelle), "Portal zeigt den Kontaktpersonen-Satz aus GLOBAL_AGENT (je Bundesstaat)");
  for (const sp of ["de", "en"] as const) {
    ok(g.globalAgentKontakt(sp, "WY") === g.GLOBAL_AGENT[sp].kontakt && g.globalAgentKontakt(sp, null) === g.GLOBAL_AGENT[sp].kontakt, `${sp}: Wyoming und ohne Staat = Satz aus GLOBAL_AGENT`);
    const fl = g.globalAgentKontakt(sp, "FL");
    ok(!/Wyoming/.test(fl) && (sp === "de" ? /Inhaber/ : /owner/).test(fl), `${sp}: Florida-Gesellschaft — kein „Wyoming verlangt …“, Inhaber bleibt`);
  }
  // Kontaktperson-Zeile beim Kunden nur bei Wyoming oder offenem Staat; Editor-Vorbelegung ebenso.
  const tagX = (iso: string) => iso;
  const plusK = { kontaktperson: "Erika Muster", agentAdresse: "1 Example Way\nMiami, FL 33100" };
  gleich(S.stationZeilen("agent", { bundesstaat: "Florida" } as any, plusK as any, "de", tagX).map((z) => z.key), ["agentAdresse"], "FL: Kunde sieht die Agent-Adresse, keine Kontaktperson");
  gleich(S.stationZeilen("agent", { bundesstaat: "WY" } as any, plusK as any, "de", tagX).map((z) => z.key), ["agentAdresse", "kontakt"], "WY: Agent-Adresse und Kontaktperson");
  gleich(S.stationZeilen("agent", {} as any, plusK as any, "de", tagX).map((z) => z.key), ["agentAdresse", "kontakt"], "Staat offen: wie bisher mit Kontaktperson");
  gleich(S.stationZeilen("eingetragen", {} as any, { aktenzeichen: "L26000123456" } as any, "de", tagX).map((z) => z.titel), ["Registernummer"], "Registernummer statt „State File Number“ beim Kunden");
  const editorQ = datei("client/src/components/global/GlobalStationen.tsx");
  ok(/s\.schluessel === "agent" && stationKontaktpersonStaat\(g\?\.bundesstaat\)/.test(editorQ), "Editor: Vorbelegung der Kontaktperson nur bei Wyoming/offenem Staat");
  const libQ = datei("server/lib/fiaon-global-mandat.ts");
  ok(/FROM fiaon_agents WHERE COALESCE\(is_test_account, FALSE\) = FALSE/.test(libQ) && /jemand aus dem FIAON-Team/.test(libQ), "Server lehnt eine Kontaktperson aus dem FIAON-Team ab");
  ok(/stationKontaktWarnungen\(neu\.kontaktAdresse, neu\.agentAdresse\)/.test(libQ) && /export async function globalKontaktVorschlag/.test(libQ), "Server: Warnungen zur Anschrift + Vorschlag aus dem Auftrag");
}

// ═══ 4 KUNDENSICHT ═══════════════════════════════════════════════════════════
abschnitt("4 Kundensicht");
const plus = { aktenzeichen: "2026-001", ein: "12-3456789", itinEnc: "v1:abc:def:ghi", itinEnde: "1234", kontoInstitut: "Bank X", kontoEroeffnetAm: "2026-10-14", registeredAgent: "Northwest", agentAdresse: "30 N Gould St", duns: "12-345-6789", hinweis: "", usTelefon: "+13075550148" };
const k = S.globalPlusFuerKunde(plus as any);
ok(!("itinEnc" in k) && !("itinEnde" in k) && !("kontoInstitut" in k) && !("registeredAgent" in k), "Kunde sieht nie verschlüsselte ITIN, Ende, Institut, Anbieter", JSON.stringify(k));
ok(k.itinMaske === "•••-••-1234" && k.itinVorhanden === true, "Kunde sieht die Maske");
ok(!("hinweis" in k), "leere Felder fallen weg");
ok(k.ein === "12-3456789" && k.duns === "12-345-6789" && k.kontoEroeffnetAm === "2026-10-14", "freigegebene Werte kommen an");
ok(!JSON.stringify(k).includes("v1:"), "kein Schlüsseltext im Kunden-JSON");
const t = S.globalPlusFuerTeam(plus as any);
ok(!("itinEnc" in t) && !("itinEnde" in t) && t.itinMaske === "•••-••-1234" && t.kontoInstitut === "Bank X", "Team: Interna ja, ITIN nur maskiert");
ok(Object.keys(S.globalPlusFuerKunde({ itinEnde: "1234" } as any)).length === 0, "ohne verschlüsselte ITIN keine Maske");
const zeilen = S.stationZeilen("itin", {}, k, "de", (x) => x);
ok(zeilen.length === 1 && zeilen[0].geheim === "itin" && zeilen[0].wert === "•••-••-1234", "Portal-Zeile ITIN: geheim, maskiert");
ok(S.stationZeilen("konto", {}, k, "de", (x) => `T${x}`).every((z) => !/Bank X/.test(z.wert)), "Konto-Zeile ohne Institut");
gleich(S.stationZeilen("adresse", {}, k, "de", (x) => x).map((z) => z.wert), ["+1 307 555 0148"], "Telefon schön formatiert");

// ═══ 5 ITIN VERSCHLÜSSELT ═════════════════════════════════════════════════════
abschnitt("5 ITIN verschlüsselt");
{
  const { encryptSecret, decryptSecret } = await import("../server/routes/fiaon-agent");
  const enc = encryptSecret("912-70-1234");
  ok(enc.startsWith("v1:") && !enc.includes("1234"), "verschlüsselt, kein Klartext", enc.slice(0, 20));
  ok(decryptSecret(enc) === "912-70-1234", "Rundweg");
  ok(encryptSecret("912-70-1234") !== enc, "jedes Mal ein neuer IV");
  ok(decryptSecret("v1:kaputt:kaputt:kaputt") === null, "Kaputtes → null, kein Absturz");
}

// ═══ 6 WORTWAHL ══════════════════════════════════════════════════════════════
abschnitt("6 Wortwahl");
const deTreffer = (x: string) => [...wandPruefen(x, ["aufgabe_an_betreuer"]).map((f) => f.hinweis), ...GLOBAL_SCHAERFER.filter((r) => r.muster.test(x)).map((r) => r.grund)];
for (const [f, paar] of Object.entries(S.GLOBAL_STATION_VERLAUF)) {
  for (const h of deTreffer(paar.de)) ok(false, `Verlauf ${f}/de`, h);
  for (const h of globalWortPruefenEn(paar.en)) ok(false, `Verlauf ${f}/en`, h.hinweis);
  ok(!/\d/.test(paar.de) && !/\d/.test(paar.en), `Verlauf ${f}: kein Wert im Satz`);
}
for (const v of M.GLOBAL_FAHRPLAN) { for (const h of deTreffer(v.text.de)) ok(false, `Fahrplan ${v.schluessel}/de`, h); for (const h of globalWortPruefenEn(v.text.en)) ok(false, `Fahrplan ${v.schluessel}/en`, h.hinweis); }
gleich(S.stationVerlaufSaetze(["itin", "kontoInstitut", "ein"], "de"), ["Ihre ITIN ist da.", "Ihre EIN ist da."], "Verlauf: nur Kundensätze, internes Feld ohne Satz");

// ═══ 7 VERDRAHTUNG ═══════════════════════════════════════════════════════════
abschnitt("7 Verdrahtung");
const mig = datei("db/migrations/123_global_stationen.sql");
const lib = datei("server/lib/fiaon-global-mandat.ts");
ok(/ADD COLUMN IF NOT EXISTS beantragt_am DATE/.test(mig) && /ADD COLUMN IF NOT EXISTS beantragt_am DATE/.test(lib), "beantragt_am: Migration und Laufzeit");
ok(/ADD COLUMN IF NOT EXISTS inhaber TEXT/.test(mig) && /ADD COLUMN IF NOT EXISTS inhaber TEXT/.test(lib), "inhaber: Migration und Laufzeit");
const CHECK = "CHECK (status IN ('offen', 'in_arbeit', 'beantragt', 'erledigt', 'entfaellt'))";
ok(mig.includes(CHECK) && lib.split(CHECK).length >= 3, "Status-Wand gleich in Migration, Tabelle und Tausch");
ok(/pg_get_constraintdef/.test(lib) && /'beantragt'/.test(lib) && /NOT VALID/.test(lib), "Laufzeit tauscht die Wand nur, wenn „beantragt“ fehlt (NOT VALID, ohne Scan)");
const fn = lib.slice(lib.indexOf("export async function globalStationSpeichern"), lib.indexOf("export async function globalItinKlartext"));
ok(fn.indexOf("stationWertePruefen(") > 0 && fn.indexOf("stationWertePruefen(") < fn.indexOf("globalGesellschaftSetzen(") && fn.indexOf("globalGesellschaftSetzen(") < fn.indexOf("UPDATE fiaon_global_auftraege"), "Station: erst prüfen, dann Grunddaten (Fristen), dann Werte");
ok(/encryptSecret\(w\)/.test(fn) && /itinEnde/.test(fn) && !/text: `[^`]*itin[^`]*\$\{w\}/i.test(fn), "ITIN verschlüsselt gespeichert, nie im Verlauf");
ok(/stationVerlaufSaetze\(gesetzt, l\.sprache\)/.test(fn) && /sichtbar: false/.test(fn), "Kundensatz beim ersten Eintragen + interne Zeile");
ok(/l\.status === "storniert"/.test(fn), "Storno-Wand");
const kap = lib.slice(lib.indexOf("async function kapitalLesen"), lib.indexOf("async function nachrichtenLesen"));
ok(/institut: !kunde/.test(kap) && /produkt: !kunde/.test(kap) && /!kunde \|\| z\.status === "zugesagt" \|\| z\.status === "aktiv"/.test(kap), "Kunde: kein Institut, kein Produkt, Betrag erst ab zugesagt");
ok(/gesellschaftPlus: globalPlusFuerKunde\(/.test(lib) && /gesellschaftPlus: globalPlusFuerTeam\(/.test(lib), "Portal bekommt die Kundensicht, Chefbüro die Teamsicht");
const gpSetzen = lib.slice(lib.indexOf("export async function globalGesellschaftPlusSetzen"), lib.indexOf("export async function globalKapitalSpeichern"));
ok(/\.\.\.\(await plusRoh\(ref\)\)/.test(gpSetzen) && /if \(!\(f\.feld in roh\)\) continue;/.test(gpSetzen), "altes Formular überschreibt die Stationswerte nicht");
const chef = datei("server/routes/fiaon-chef-global.ts");
ok(/"\/chef\/global\/mandate\/:ref\/station", requireChef\("leitung"\)/.test(chef) && /"\/chef\/global\/mandate\/:ref\/itin", requireChef\("leitung"\)/.test(chef), "Chef-Routen station + itin");
const bereich = datei("server/routes/fiaon-global-bereich.ts");
for (const r of ["/agent/global/auftraege/:ref/stationen", "/agent/global/auftraege/:ref/station", "/agent/global/auftraege/:ref/itin", "/agent/global/auftraege/:ref/kapital"]) ok(bereich.includes(`"${r}", requireAgent`), `Office-Route ${r}`);
const kItin = bereich.slice(bereich.indexOf('router.post("/global/mein-auftrag/:ref/itin"'));
ok(kItin.indexOf("zutritt(req, res)") > 0 && kItin.indexOf("zutritt(req, res)") < kItin.indexOf("itinJeRef(") && kItin.indexOf("itinJeRef(") < kItin.indexOf("globalItinKlartext("), "Kunde: Token → Drossel → Klartext");
ok(/globalPortalNeuFrei/.test(kItin.slice(0, kItin.indexOf("globalItinKlartext("))) && /no-store/.test(kItin.slice(0, 600)), "Kunde: nur im freigeschalteten Portal, nie zwischengespeichert");
const portal = datei("client/src/pages/global-portal.tsx");
ok(/stationZeilen\(/.test(portal) && /data-fiaon="itin-anzeigen"/.test(portal) && /mitToken\("\/itin"\)/.test(portal), "Portal: Werte unter Stationen, ITIN „Anzeigen“");
ok(!/itinEnc|kontoInstitut/.test(portal), "Portal liest nie verschlüsselte ITIN oder Institut");
ok(/seite === "gesellschaft"/.test(portal) && /seite === "adressen"/.test(portal), "Portal: Seiten „Ihre Gesellschaft“ und „Nummer & Adressen“");
const ed = datei("client/src/components/global/GlobalStationen.tsx");
ok(/stationWertePruefen\(/.test(ed) && /`\$\{basis\}\/station`/.test(ed) && /`\$\{basis\}\/itin`/.test(ed) && /`\$\{basis\}\/kapital`/.test(ed), "Editor: prüft wie der Server, speichert über station/itin/kapital");
ok(/setOptimistisch\(null\); setZustand\("fehler"\)/.test(ed), "Editor: optimistisch, bei Fehler zurück und Fehler bleibt");
ok(/GlobalStationen/.test(datei("client/src/components/admin/ChefGlobal.tsx")) && /GlobalStationen/.test(datei("client/src/pages/agent/global-akte.tsx")), "Editor im Chefbüro und im Office");
const css = [datei("client/src/styles/global-stationen.css"), datei("client/src/styles/global-portal-nav.css")].join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
ok(/prefers-reduced-motion/.test(css) && !/gold|#c9a|#d4af|#b8860b|#daa520|#fbbf24/i.test(css), "CSS: Bewegung abschaltbar, kein Gold");

// ═══ 8 GEGENPROBE ════════════════════════════════════════════════════════════
abschnitt("8 Gegenprobe");
ok(deTreffer("Ihre ITIN kommt bis zu 3 Wochen schneller").length > 0, "Wand erkennt „bis zu“ / Frist");
ok(S.stationAnbieterImText("LegalZoom Inc") && !S.stationAnbieterImText("412 W 17th Street"), "Anbieter-Erkennung schlägt an, Adresse nicht");
ok(S.globalPlusFuerKunde({ itinEnc: "v1:x", itinEnde: "9999", kontoInstitut: "X" } as any).kontoInstitut === undefined, "Kundensicht entfernt Interna auch bei Mischdaten");
ok(netz.length === 0, "kein Netzzugriff", netz.join(", "));

// ═══ 9 BANKVERBINDUNG (E-553) ════════════════════════════════════════════════
abschnitt("9 Bankverbindung (E-553)");
{
  // 9a Formate
  gleich(S.stationRouting("011000015"), "011000015", "Routing: Testnummer 011000015 (Prüfsumme stimmt)");
  gleich(S.stationRouting(" 0110-00015 "), "011000015", "Routing: Leerzeichen/Striche fallen weg, neun Ziffern bleiben");
  for (const x of ["011000016", "123456789", "01100001", "0110000155", "000000000", "01100001a", ""]) ok(S.stationRouting(x) === null, `Routing abgelehnt: „${x}“`);
  gleich(S.stationSwift("DEUTDEFF"), "DEUTDEFF", "SWIFT 8 Zeichen");
  gleich(S.stationSwift("deut de ff 500"), "DEUTDEFF500", "SWIFT 11 Zeichen, groß, ohne Leerzeichen");
  for (const x of ["DEUTDEF", "DEUTDEFF5", "DEUTDEFF5000", "1EUTDEFF", "DEUT1EFF", "DEUTDEF!", ""]) ok(S.stationSwift(x) === null, `SWIFT abgelehnt: „${x}“`);
  gleich(S.stationKontoNummer("0001 2345-6789"), "000123456789", "Kontonummer: Ziffern bleiben (auch führende Nullen)");
  gleich(S.stationKontoNummer("1234"), "1234", "Kontonummer: 4 Ziffern reichen");
  gleich(S.stationKontoNummer("12345678901234567"), "12345678901234567", "Kontonummer: 17 Ziffern gehen");
  for (const x of ["123", "123456789012345678", "12AB5678", ""]) ok(S.stationKontoNummer(x) === null, `Kontonummer abgelehnt: „${x}“`);
  gleich(S.stationKontoNummerMaske("6789"), "•••• 6789", "Maske •••• 6789");
  ok(S.stationKontoNummerMaske("6") === null && S.stationKontoNummerMaske("67890") === null && S.stationKontoNummerMaske(null) === null, "Maske nur mit zwei bis vier Ziffern");
  // Gegenprüfung: Das unverschlüsselte Ende ist nie mehr als die Hälfte — sonst wäre die Maske einer kurzen Nummer der Klartext.
  gleich(S.stationKontoNummerEnde("000123456789"), "6789", "Ende einer langen Nummer: vier Ziffern");
  gleich(S.stationKontoNummerEnde("1234"), "34", "Ende bei 4 Ziffern: nur zwei");
  gleich(S.stationKontoNummerEnde("123456"), "456", "Ende bei 6 Ziffern: nur drei");
  for (const nr of ["1234", "12345", "123456", "1234567", "12345678"]) {
    const ende = S.stationKontoNummerEnde(nr); const maske = S.stationKontoNummerMaske(ende) ?? "";
    ok(!!maske && ende.length * 2 <= nr.length && maske.replace(/\D/g, "") !== nr, `Kontonummer mit ${nr.length} Ziffern: Maske verrät höchstens die Hälfte (${maske})`);
  }

  // 9b Prüfung an der Station
  const felderKonto = (S.GLOBAL_STATION_FELDER.konto ?? []).map((f) => f.feld);
  gleich(felderKonto.slice(0, 2), ["kontoInstitut", "kontoEroeffnetAm"], "Institut (intern) und Eröffnet am bleiben vorn");
  for (const f of ["kontoInhaber", "kontoInhaberAdresse", "kontoBank", "kontoNummer", "kontoAchRouting", "kontoWireRouting", "kontoSwift", "kontoArt", "kontoWaehrung", "kontoBankAdresse"]) ok(felderKonto.includes(f), `Station Konto hat das Feld ${f}`);
  ok(!/nie eine Kontonummer/.test(JSON.stringify(S.GLOBAL_STATION_FELDER.konto)), "kein alter Hilfetext „nie eine Kontonummer“ mehr");
  const pk = S.stationWertePruefen("konto", {
    kontoInhaber: " MUSTER   HOLDINGS LLC ", kontoBank: "Muster Bank N.A.", kontoNummer: "0001 2345 6789", kontoAchRouting: "011-000-015", kontoWireRouting: "011000015",
    kontoSwift: "musb us 33", kontoArt: "Checking", kontoWaehrung: "USD", kontoBankAdresse: "1 Example Plaza\nMusterstadt, NY 10001",
    kontoInhaberAdresse: "100 Muster Avenue\nMusterstadt, WY 82001",
  }, HEUTE);
  gleich(pk, { ok: true, werte: { grund: {}, plus: {
    kontoInhaber: "MUSTER HOLDINGS LLC", kontoInhaberAdresse: "100 Muster Avenue\nMusterstadt, WY 82001", kontoBank: "Muster Bank N.A.", kontoNummer: "000123456789",
    kontoAchRouting: "011000015", kontoWireRouting: "011000015", kontoSwift: "MUSBUS33", kontoArt: "checking", kontoWaehrung: "USD", kontoBankAdresse: "1 Example Plaza\nMusterstadt, NY 10001",
  } } }, "Bankverbindung: alles geprüft und formatiert (Kontonummer im Klartext nur bis zum Server)");
  const fRouting = S.stationWertePruefen("konto", { kontoAchRouting: "011000016" }, HEUTE) as any;
  ok(!fRouting.ok && fRouting.feld === "kontoAchRouting" && /neun Ziffern/.test(fRouting.error) && /Prüfziffer/.test(fRouting.error), "falsche Prüfsumme → verständlicher Fehler am Feld", fRouting.error);
  const fWire = S.stationWertePruefen("konto", { kontoWireRouting: "12345" }, HEUTE) as any;
  ok(!fWire.ok && fWire.feld === "kontoWireRouting" && /Wire/.test(fWire.error), "Wire-Routing zu kurz → Fehler nennt das Feld", fWire.error);
  const fSwift = S.stationWertePruefen("konto", { kontoSwift: "DEUT" }, HEUTE) as any;
  ok(!fSwift.ok && fSwift.feld === "kontoSwift" && /8 oder 11 Zeichen/.test(fSwift.error), "SWIFT falsch → Fehler", fSwift.error);
  const fNr = S.stationWertePruefen("konto", { kontoNummer: "12AB" }, HEUTE) as any;
  ok(!fNr.ok && fNr.feld === "kontoNummer" && /4 bis 17 Ziffern/.test(fNr.error), "Kontonummer mit Buchstaben → Fehler", fNr.error);
  ok(!S.stationWertePruefen("konto", { kontoNummer: "123" }, HEUTE).ok, "Kontonummer zu kurz → Fehler");
  // Kontotyp: feste Auswahl, gespeichert als Code, gezeigt je Sprache.
  gleich(S.stationWertePruefen("konto", { kontoArt: "Sparkonto (Savings)" }, HEUTE), { ok: true, werte: { grund: {}, plus: { kontoArt: "savings" } } }, "Kontotyp: Auswahl → Code „savings“");
  const fArt = S.stationWertePruefen("konto", { kontoArt: "Girokonto Premium" }, HEUTE) as any;
  ok(!fArt.ok && fArt.feld === "kontoArt" && /Checking/.test(fArt.error), "Kontotyp außerhalb der Auswahl → Fehler", fArt.error);
  ok(S.stationKontoArtText("checking", "de") === "Girokonto (Checking)" && S.stationKontoArtText("checking", "en") === "Checking" && S.stationKontoArtText("savings", "en") === "Savings", "Kontotyp je Sprache");
  ok(/Kunde sieht es nie/.test(S.GLOBAL_STATION_FELDER.konto.find((f) => f.feld === "kontoInstitut")?.hilfe ?? "") && /Überweisungsdaten/.test(S.GLOBAL_STATION_FELDER.konto.find((f) => f.feld === "kontoBank")?.hilfe ?? ""), "Hilfetexte: Institut nur intern, Bank wie in den Überweisungsdaten");
  gleich(S.stationWertePruefen("konto", { kontoNummer: "" }, HEUTE), { ok: true, werte: { grund: {}, plus: { kontoNummer: null } } }, "Kontonummer leer = leeren");
  // Anbieter-Wand: die eigene Bank des Kunden darf heißen, wie sie heißt — sonst bleibt die Wand.
  ok(S.stationAnbieterImText("Northwest Muster Bank") && S.stationWertePruefen("konto", { kontoBank: "Northwest Muster Bank", kontoBankAdresse: "Northwest Muster Bank\n1 Example Plaza\nMusterstadt, IA 50000" }, HEUTE).ok, "Bank und Bankanschrift: Anbieter-Wand greift nicht (eigene Bank des Kunden)");
  ok(!S.stationWertePruefen("konto", { kontoInhaber: "Northwest Registered Agent" }, HEUTE).ok, "Kontoinhaber: Anbieter-Wand bleibt");
  ok(!S.stationWertePruefen("agent", { agentAdresse: "Northwest Registered Agent\n30 N Gould St\nSheridan, WY 82801" }, HEUTE).ok, "Agent-Adresse: Anbieter-Wand unverändert");
  ok(!alleFelder.some((f) => f.feld.startsWith("konto") && f.feld !== "kontoInstitut" && f.intern), "Bankfelder sind keine internen Felder (außer dem Institut)");

  // 9c Kundenwand und Teamsicht
  const KLAR = "000123456789";
  const plusB = {
    kontoInstitut: "Partner X", kontoEroeffnetAm: "2026-10-14", kontoInhaber: "MUSTER HOLDINGS LLC", kontoBank: "Muster Bank N.A.", kontoNummerEnc: "v1:aaa:bbb:ccc", kontoNummerEnde: "6789",
    kontoAchRouting: "011000015", kontoWireRouting: "011000015", kontoSwift: "MUSBUS33", kontoArt: "checking", kontoWaehrung: "USD", kontoBankAdresse: "1 Example Plaza\nMusterstadt, NY 10001",
    kontoInhaberAdresse: "100 Muster Avenue\nMusterstadt, WY 82001",
  };
  const kb = S.globalPlusFuerKunde(plusB as any);
  const kbJson = JSON.stringify(kb);
  ok(!("kontoNummerEnc" in kb) && !("kontoNummerEnde" in kb) && !("kontoNummer" in kb) && !("kontoInstitut" in kb), "Kunde: nie verschlüsselte Kontonummer, nie das Ende, nie Klartext, nie das Institut", kbJson);
  ok(!kbJson.includes("v1:") && !kbJson.includes(KLAR) && !kbJson.includes("Partner X"), "Kunden-JSON ohne Schlüsseltext, Klartext oder Institut");
  ok(kb.kontoNummerMaske === "•••• 6789" && kb.kontoNummerVorhanden === true, "Kunde sieht die Maske •••• 6789");
  ok(kb.kontoBank === "Muster Bank N.A." && kb.kontoInhaber === "MUSTER HOLDINGS LLC" && kb.kontoAchRouting === "011000015" && kb.kontoWireRouting === "011000015" && kb.kontoSwift === "MUSBUS33" && kb.kontoArt === "checking" && kb.kontoWaehrung === "USD" && !!kb.kontoBankAdresse && !!kb.kontoInhaberAdresse, "Kunde sieht Inhaber mit Anschrift, Bank, ACH, Wire, SWIFT, Kontotyp, Währung, Bankanschrift");
  ok(Object.keys(S.globalPlusFuerKunde({ kontoNummerEnde: "6789" } as any)).length === 0, "ohne verschlüsselte Kontonummer keine Maske");
  ok(!(S.GLOBAL_PLUS_KUNDE as readonly string[]).some((f) => /Enc$|Ende$|^kontoNummer$|kontoInstitut/.test(f)), "Freigabeliste enthält weder Enc/Ende noch Kontonummer noch Institut");
  const tb = S.globalPlusFuerTeam({ ...plusB, itinEnc: "v1:x", itinEnde: "1234" } as any);
  ok(!("kontoNummerEnc" in tb) && !("kontoNummerEnde" in tb) && tb.kontoNummerMaske === "•••• 6789" && tb.kontoNummerVorhanden === true && tb.kontoInstitut === "Partner X" && tb.itinMaske === "•••-••-1234", "Team: Interna ja, Kontonummer und ITIN nur maskiert", JSON.stringify(tb));
  ok(!("kontoNummerMaske" in S.globalPlusFuerTeam({ kontoNummerEnde: "6789" } as any)), "Team: ohne verschlüsselte Kontonummer keine Maske");

  // 9d Zeilen im Portal: Reihenfolge, Maske, Kopie
  const zb = S.stationZeilen("konto", {}, kb, "de", (x) => `T${x}`);
  gleich(zb.map((z) => z.key), ["kontoInhaber", "kontoInhaberAdresse", "kontoBank", "kontoNummer", "kontoAch", "kontoWire", "kontoSwift", "kontoArt", "kontoBankAdresse", "konto"], "Zeilen: Inhaber · Anschrift des Inhabers · Bank · Kontonummer · ACH · Wire · SWIFT · Typ/Währung · Anschrift · eröffnet");
  const zNr = zb.find((z) => z.key === "kontoNummer");
  ok(zNr?.geheim === "kontonummer" && zNr.wert === "•••• 6789" && !zNr.kopie, "Kontonummer-Zeile: geheim, maskiert, ohne Kopie des Klartexts");
  ok(zb.filter((z) => ["kontoInhaber", "kontoInhaberAdresse", "kontoBank", "kontoAch", "kontoWire", "kontoSwift", "kontoBankAdresse"].includes(z.key)).length === 7
    && zb.filter((z) => ["kontoInhaber", "kontoInhaberAdresse", "kontoBank", "kontoAch", "kontoWire", "kontoSwift", "kontoBankAdresse"].includes(z.key)).every((z) => z.kopie === z.wert), "Inhaber, Anschriften, Bank, ACH, Wire, SWIFT: kopierbar");
  gleich(zb.find((z) => z.key === "kontoArt")?.wert, "Girokonto (Checking) · USD", "Kontotyp (deutsch) und Währung in einer Zeile");
  gleich(S.stationZeilen("konto", {}, kb, "en", (x) => x).find((z) => z.key === "kontoArt")?.wert, "Checking · USD", "Kontotyp englisch");
  gleich(zb.find((z) => z.key === "konto")?.wert, "T2026-10-14", "„Geschäftskonto eröffnet am“ wie bisher, am Ende");
  ok(zb.every((z) => !z.wert.includes(KLAR) && !/Partner X/.test(z.wert)), "keine Zeile mit Klartext oder Institut");
  gleich(S.stationZeilen("konto", {}, kb, "en", (x) => x).map((z) => z.titel), ["Account holder", "Account holder address", "Bank", "Account number", "ACH routing number", "Wire routing number", "SWIFT/BIC", "Account type and currency", "Bank address", "Business account opened on"], "Zeilen englisch");
  gleich(S.stationZeilen("konto", {}, { kontoWaehrung: "USD" } as any, "de", (x) => x).map((z) => [z.titel, z.wert]), [["Währung", "USD"]], "nur Währung: eigene Beschriftung");
  gleich(S.stationZeilen("konto", {}, { kontoEroeffnetAm: "2026-10-14" } as any, "de", (x) => x).map((z) => z.key), ["konto"], "alte Akte mit nur dem Eröffnungstag: wie bisher eine Zeile");

  // 9e Verlauf
  gleich(S.stationVerlaufSaetze(["kontoNummer"], "de"), ["Ihre US-Bankverbindung steht in Ihrem Portal."], "Verlauf beim ersten Eintragen der Kontonummer (de)");
  gleich(S.stationVerlaufSaetze(["kontoNummer"], "en"), ["Your US bank details are now in your portal."], "Verlauf (en)");
  gleich(S.stationVerlaufSaetze(["kontoAchRouting", "kontoSwift", "kontoBank"], "de"), [], "Routing, SWIFT, Bank: kein eigener Kundensatz (eine Meldung genügt)");

  // 9f Verschlüsselung (Rundweg) und Server
  const { encryptSecret, decryptSecret } = await import("../server/routes/fiaon-agent");
  const encK = encryptSecret(KLAR);
  ok(encK.startsWith("v1:") && !encK.includes(KLAR) && decryptSecret(encK) === KLAR, "Kontonummer: verschlüsselt, Rundweg");
  const libB = datei("server/lib/fiaon-global-mandat.ts");
  const fnB = libB.slice(libB.indexOf("export async function globalStationSpeichern"), libB.indexOf("export async function globalItinKlartext"));
  ok(/neu\.kontoNummerEnc = encryptSecret\(w\); neu\.kontoNummerEnde = stationKontoNummerEnde\(w\)/.test(fnB), "Server: Kontonummer verschlüsselt + Ende höchstens zur Hälfte (stationKontoNummerEnde)");
  ok(/delete neu\.kontoNummerEnc; delete neu\.kontoNummerEnde;/.test(fnB), "Server: Leeren entfernt beides");
  ok(!/neu\.kontoNummer\s*=|neu\[["']kontoNummer["']\]\s*=/.test(fnB) && !/text: `[^`]*\$\{w\}/.test(fnB), "Server: nie Klartext in gesellschaft_plus oder im Verlauf");
  ok(/gesellschaftPlus: globalPlusFuerTeam\(neu as GlobalGesellschaftPlus\)/.test(fnB), "Server: Antwort nur über die Teamsicht (maskiert)");
  const kFn = libB.slice(libB.indexOf("export async function globalKontoNummerKlartext"), libB.indexOf("export async function globalKontoNummerKlartext") + 900);
  ok(kFn.length > 100 && /decryptSecret\(p\.kontoNummerEnc\)/.test(kFn) && /Kontonummer im Klartext angezeigt \(\$\{wer\.team\.name\}\)\./.test(kFn) && /sichtbar: false/.test(kFn), "globalKontoNummerKlartext: Team-Zugriff hinterlässt eine interne Zeile (ohne Nummer)");

  // 9g Routen
  const chefB = datei("server/routes/fiaon-chef-global.ts");
  ok(/"\/chef\/global\/mandate\/:ref\/kontonummer", requireChef\("leitung"\)/.test(chefB), "Chef-Route /kontonummer mit requireChef(„leitung“)");
  const bereichB = datei("server/routes/fiaon-global-bereich.ts");
  ok(bereichB.includes(`"/agent/global/auftraege/:ref/kontonummer", requireAgent`), "Office-Route /kontonummer mit requireAgent");
  const agentK = bereichB.slice(bereichB.indexOf('"/agent/global/auftraege/:ref/kontonummer"'), bereichB.indexOf('"/agent/global/auftraege/:ref/kontonummer"') + 700);
  ok(/office\(req, res, false\)/.test(agentK) && /globalKontoNummerKlartext\(z\.ref, \{ team: z\.agent \}\)/.test(agentK) && /no-store/.test(agentK), "Office: dieselbe Wand wie /itin, nie zwischengespeichert");
  const kKonto = bereichB.slice(bereichB.indexOf('router.post("/global/mein-auftrag/:ref/kontonummer"'));
  ok(kKonto.indexOf("zutritt(req, res)") > 0 && kKonto.indexOf("zutritt(req, res)") < kKonto.indexOf("kontoNummerJeRef(") && kKonto.indexOf("kontoNummerJeRef(") < kKonto.indexOf("globalKontoNummerKlartext("), "Kunde: Token → Drossel → Klartext");
  ok(/globalPortalNeuFrei/.test(kKonto.slice(0, kKonto.indexOf("globalKontoNummerKlartext(ref"))) && /no-store/.test(kKonto.slice(0, 600)), "Kunde: nur im freigeschalteten Portal, nie zwischengespeichert");
  // Gegenprüfung: In der Kundenansicht (Vorschau) hinterlässt „Anzeigen“ eine interne Spur — bei Kontonummer UND ITIN.
  const kItin = bereichB.slice(bereichB.indexOf('router.post("/global/mein-auftrag/:ref/itin"'));
  ok(/globalKontoNummerKlartext\(ref, \{ team: vorschauTeam\(req\) \}\)/.test(kKonto.slice(0, 1400)) && /globalItinKlartext\(ref, \{ team: vorschauTeam\(req\) \}\)/.test(kItin.slice(0, 1400)), "Kunde-Route: in der Vorschau gilt der Blick als Team-Zugriff (Kontonummer und ITIN)");
  const vt = bereichB.slice(bereichB.indexOf("function vorschauTeam"), bereichB.indexOf("function vorschauTeam") + 400);
  ok(/if \(!istVorschau\(req\)\) return null;/.test(vt) && /readChef\(req\)/.test(vt), "vorschauTeam: nur in der Vorschau, mit der Chefbüro-Kennung");

  // 9h Portal und Editor
  const portalB = datei("client/src/pages/global-portal.tsx");
  ok(/mitToken\("\/kontonummer"\)/.test(portalB) && /data-fiaon="kontonummer-anzeigen"/.test(portalB) && /setKontoNrKlar\(null\), 20_000/.test(portalB), "Portal: Kontonummer „Anzeigen“ für 20 Sekunden");
  ok(/data-fiaon="portal-bankverbindung"/.test(portalB) && /stationWerte\("konto"\)\.zeilen/.test(portalB) && /hatBankverbindung &&/.test(portalB), "Portal: Karte „Ihre US-Bankverbindung“ aus stationZeilen(„konto“), nur mit Bankangaben");
  const kapStart = portalB.indexOf('seite === "kapital" && <div className="gp-haupt">');
  ok(kapStart > 0 && portalB.indexOf('data-fiaon="portal-bankverbindung"', kapStart) > kapStart && portalB.indexOf('data-fiaon="portal-bankverbindung"', kapStart) < portalB.indexOf('id="gp-kapital"', kapStart), "Portal: die Karte steht OBEN in „Banken & Kapital“");
  ok(/bankTitel: "Ihre US-Bankverbindung"/.test(portalB) && /bankTitel: "Your US bank details"/.test(portalB), "Portal: Titel de + en");
  ok(/data-fiaon="buero-konto-maske"/.test(portalB) && /gp\.kontoNummerMaske/.test(portalB), "Büro-Kachel „Konto“ zeigt die Maske");
  ok(/w\.kontoEroeffnet\(tagKurz\(gp\.kontoEroeffnetAm\)\) : hatBankverbindung \? w\.kontoDa : kontoSatz/.test(portalB), "Büro-Kachel: mit Bankverbindung nie „folgt“ oder „in Vorbereitung“");
  ok(/hatBankverbindung \? \(de \? "US-Bankverbindung" : "US bank details"\)/.test(portalB) && /"Eintrag" : "Einträge"/.test(portalB), "Menü „Kapital“ nennt die Bankverbindung, Einzahl richtig");
  ok(/status === 429 \? w\.geheimWarten : s === "en" \? rueckfall/.test(portalB), "Portal EN: eigene Fehlersätze statt der deutschen Server-Sätze");
  ok(/const hatBankverbindung = stationHatBankverbindung\(gp\)/.test(portalB) && S.stationHatBankverbindung({ kontoInhaberAdresse: "x" } as any) && !S.stationHatBankverbindung({ kontoEroeffnetAm: "2026-10-14" } as any), "eine Stelle für „hat Bankverbindung“ (nicht nur der Eröffnungstag)");
  ok(!/kontoNummerEnc|kontoNummerEnde/.test(portalB), "Portal liest nie die verschlüsselte Kontonummer oder ihr Ende");
  const edB = datei("client/src/components/global/GlobalStationen.tsx");
  ok(/`\$\{basis\}\/kontonummer`/.test(edB) && /f\.art === "itin" \|\| f\.art === "kontonummer"/.test(edB) && /"Neu eingeben"/.test(edB), "Editor: Kontonummer wie die ITIN (Maske, Anzeigen, Neu eingeben)");
  ok(/"routing", "swift", "kontonummer"\]\.includes\(f\.art\)/.test(edB), "Editor: Routing/SWIFT/Kontonummer werden beim Verlassen formatiert");
  ok(!/kontoNummerEnc/.test(edB), "Editor liest nie die verschlüsselte Kontonummer");
  ok(/stationKontoNummerMaske\(stationKontoNummerEnde\(w\)\)/.test(edB), "Editor: Optimismus-Maske nach derselben Regel wie der Server");
  ok(/f\.art === "kontoart" \?/.test(edB) && /STATION_KONTOARTEN\.map/.test(edB), "Editor: Kontotyp als Auswahl");
  // Gegenprüfung: der zweite Team-Editor (Chefbüro › Global-Kunden › Firmendaten) kennt die Kontonummer.
  const cgB = datei("client/src/components/admin/chef-global-kunden-teile.tsx");
  ok(/if \(f\.art === "kontonummer"\) return String\(p\.kontoNummerMaske \?\? ""\);/.test(cgB), "Firmendaten: Kontonummer als Maske");
  ok(/const geheim = STATION_GEHEIM_ARTEN\.includes\(f\.art\);/.test(cgB) && /const roh = geheim \? "" :/.test(cgB) && /if \(geheim && !wert\.trim\(\)\)/.test(cgB), "Firmendaten: Feld startet leer, leere Eingabe löscht nie");
  ok(/\/chef\/global\/mandate\/\$\{encodeURIComponent\(gref\)\}\/kontonummer`, "POST"\)/.test(cgB) && /window\.confirm\(satz\)/.test(cgB) && /data-cgn=\{`\$\{f\.art\}-loeschen`\}/.test(cgB), "Firmendaten: „Anzeigen“ über /kontonummer, „Löschen“ mit Rückfrage");
  ok(/\["ein", "duns", "itin", "kontonummer", "routing"\]\.includes\(f\.art\) \? "numeric"/.test(cgB) && /f\.art === "kontoart" \?/.test(cgB), "Firmendaten: Ziffernfeld für Kontonummer/Routing, Kontotyp als Auswahl");
  // Rundgang und Agenten-Neuigkeit ziehen mit.
  const rgB = datei("client/src/pages/agent/rundgaenge.ts");
  ok(/Die Station „Konto“ ist die ganze US-Bankverbindung/.test(rgB) && /Geschäftskonto mit ganzer US-Bankverbindung/.test(rgB), "Rundgang erklärt die Bankverbindung (Office und Chefbüro)");
  ok(/id: "2026-12-08-us-bankverbindung"/.test(datei("client/src/pages/agent/updates-data.ts")), "Agenten-Neuigkeit eingetragen");

  // 9i Wortwahl der neuen Kundensätze
  for (const x of ["Ihre US-Bankverbindung", "Alle Angaben Ihres US-Geschäftskontos an einem Ort — zum Nachschlagen und Kopieren."]) for (const h of deTreffer(x)) ok(false, `Portal-Satz de: ${x}`, h);
  for (const x of ["Your US bank details", "Every detail of your US business account in one place — to look up and copy."]) for (const h of globalWortPruefenEn(x)) ok(false, `Portal-Satz en: ${x}`, h.hinweis);
}

console.log(`\n${gut} ok, ${rot.length} rot.`);
if (rot.length) process.exitCode = 1;
