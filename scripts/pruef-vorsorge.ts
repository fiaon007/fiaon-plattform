// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-487 (09.11.2026): „IHR VORSORGE-ÜBERBLICK“ — Selbstbuchung beim Partner, Maras Mail und Justins Knopf
//
//   A  REIN (immer, ohne Datenbank — db-pool bekommt eine Adresse, zu der nie verbunden wird):
//      1. Persönlicher Link: gültig, abgelaufen, gefälscht, fremd (Termin-Link), Vorschau; im Protokoll verborgen.
//      2. Das Kästchen: Wortlaut buchstabengetreu gegen eine ausgeschriebene Kopie, eigene Fassung, nie vorangekreuzt
//         (Quelltext-Wachen), ohne echtes „true“ entsteht nichts (vor jeder Datenbankarbeit), der Wortlaut steht nur in shared/.
//      3. Kreis-Filter als reine Regel: jeder Sperrgrund, Grün / Grün + Gelb, je Mensch eine Mail, nie A/B/C, AT/CH, Global,
//         Gesperrte, Abgemeldete; Vorgabe AUS; die Fakten-Abfrage trägt jede Regel.
//      4. Die Mail: Vorlage im Motor, Absender welcome@ mit Maras Karte, Abmeldelink + List-Unsubscribe (Brevo abgefangen),
//         Wortwand (kein „bis zu“, kein Bank-Satz, keine Chancen/Finanzierung, FIAON empfiehlt nichts, Sie-Form), Rot-Proben.
//      5. Takt: Fenster 09–19 Uhr Berlin (Winter und Sommer), Tagesdeckel 60, gleichmäßig über 20 Läufe, Aufholbremse.
//      6. Tür und Verdrahtung: Freigabe-Pflicht in make-webhook.ts (schließt bei Störung), nur Motor, Global-Wand, Werbung
//         immer, Takt im Tageslauf, Chefbüro-Wege, Kanal-Texte (Partnerbrief, Kundenbestätigung), Kundentexte ohne Interna.
//      7. Nachbesserung nach dem Gutachten (09.11.): offener Termin = Einwilligung nicht widerrufen, Widerruf genau einmal
//         gemeldet, je Kunde ein offener Termin (auch im Server), Rückruf-Auftrag über auftragErledigen, gemailt nur mit
//         buchbarem Partner, Prüfversand mit Beispielnamen nur an die gespeicherte Testadresse, Freigeben nur Inhaber.
//
//   env -i HOME="$HOME" PATH="$PATH" TZ=Europe/Berlin CRONS=aus BREVO_API_KEY=pruef node_modules/.bin/tsx scripts/pruef-vorsorge.ts
//
//   B  NUR gegen eine LOKALE Kopie (Prüfstand, PG 127.0.0.1:54329) — der Weg mit Datenbank (Gutachten 09.11., Mangel 8):
//      erfundene Kundin bucht über den persönlichen Link → Rückruf-Auftrag „auto“ geschlossen → zweite Buchung abgelehnt (Seite
//      und Kern) → „Termin nicht mehr gewünscht“: kein gebuchter Termin mehr, genau EINE Widerruf-Mail, zweiter Klick nichts →
//      neu buchbar → „Kein Gespräch gewünscht“ → Takt und Tür (test: false) ohne Freigabe geschlossen. Räumt nur eigene Zeilen
//      auf und stellt die Schalter zurück. Aufruf:
//        env -i HOME=$HOME PATH=$PATH TZ=Europe/Berlin CRONS=aus BREVO_API_KEY=pruef SESSION_SECRET=pruef \
//          DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_…?sslmode=require' node_modules/.bin/tsx scripts/pruef-vorsorge.ts
//
// Nichts wird versendet: fetch zu api.brevo.com wird abgefangen und nur protokolliert.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";

// Teil B nur gegen den lokalen Prüfstand. Jede andere Adresse (auch keine) heißt: nur Teil A — und db-pool bekommt dann eine
// Adresse, zu der nie verbunden wird (postgres verbindet erst bei der ersten Abfrage).
const TEIL_B = /@(127\.0\.0\.1|localhost):54329\//.test(String(process.env.DATABASE_URL ?? ""));
if (!TEIL_B) {
  if (process.env.DATABASE_URL) console.error("Teil B nur gegen den lokalen Prüfstand (127.0.0.1:54329) — es läuft nur Teil A.");
  process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
}
process.env.SESSION_SECRET = process.env.SESSION_SECRET || "pruef-vorsorge";
process.env.CRONS = "aus";

let gut = 0, schlecht = 0;
function ok(b: unknown, was: string, extra: unknown = "") {
  if (b) { gut++; console.log(`  ✓ ${was}`); }
  else { schlecht++; console.log(`  ✗ ${was}${extra !== "" ? ` — ${typeof extra === "string" ? extra : JSON.stringify(extra).slice(0, 400)}` : ""}`); }
}
const lies = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
/** Kommentare raus — wer Quelltext prüft, darf die Begründung nicht treffen (AGENTS.md). */
const ohneKommentare = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");

// ── Brevo abfangen ──────────────────────────────────────────────────────────
const brevo: { an: string; betreff: string; headers: Record<string, string>; text: string; html: string }[] = [];
const echtFetch = globalThis.fetch;
/** Was der Sammelbericht von Brevo antwortet (je Kennzeichen); null = Brevo ist gestört. */
let bericht: Record<string, Record<string, number>> | null = {};
globalThis.fetch = (async (url: any, init?: any) => {
  if (String(url).includes("/smtp/statistics/aggregatedReport")) {
    if (!bericht) return new Response("Too Many Requests", { status: 429 });
    const leer = { requests: 0, delivered: 0, hardBounces: 0, softBounces: 0, spamReports: 0 };
    return new Response(JSON.stringify({ ...leer, ...(bericht[new URL(String(url)).searchParams.get("tag") ?? ""] ?? {}) }), { status: 200, headers: { "Content-Type": "application/json" } });
  }
  if (String(url).includes("api.brevo.com")) {
    const b = JSON.parse(String(init?.body ?? "{}"));
    brevo.push({ an: b.to?.[0]?.email, betreff: b.subject, headers: b.headers ?? {}, text: String(b.textContent ?? ""), html: String(b.htmlContent ?? "") });
    return new Response(JSON.stringify({ messageId: `<pruef-${brevo.length}@brevo>` }), { status: 201, headers: { "Content-Type": "application/json" } });
  }
  return echtFetch(url, init);
}) as typeof fetch;

/** Ein Berliner Zeitpunkt „JJJJ-MM-TT HH:MM“ — über die Zeitzonenangabe, nie über die Rechneruhr. */
function berlin(tag: string, hhmm: string, sommer = false): Date {
  return new Date(`${tag}T${hhmm}:00${sommer ? "+02:00" : "+01:00"}`);
}

async function main() {
  const S = await import("../shared/fiaon-vorsorge");
  const KL = await import("../shared/fiaon-koop-lieferung");
  const V = await import("../server/lib/fiaon-vorsorge");
  const E = await import("../server/lib/fiaon-vorsorge-einladung");
  const L = await import("../server/lib/fiaon-koop-lieferung");
  const T = await import("../server/lib/fiaon-termine");
  const motor = await import("../server/mail/motor");
  const { vorsorgeMailWand } = await import("../server/mail/vorlagen/vorsorge-wand");
  const { payloadSchwaerzen } = await import("../server/lib/fiaon-mail-log");
  const F = await import("../server/lib/fiaon-mail-frequenz");
  const { MAKE_EVENT_REGISTRY } = await import("../server/make-events-registry");
  const { koopParameterAus } = await import("../shared/fiaon-global-angebot-koop");

  // ═════════════════════════════════════════════════════════════════════════
  console.log("1 · Der persönliche Link");
  // ═════════════════════════════════════════════════════════════════════════
  const jetzt = Date.now();
  const tok = V.vorsorgeTokenErzeugen(4711);
  const t1 = V.vorsorgeTokenPruefen(tok);
  ok(t1?.art === "person" && t1.personId === 4711 && !t1.abgelaufen, "gültiger Link öffnet genau diese Person", t1);
  const exp = Number(tok.split(".")[1]);
  ok(Math.abs(exp - jetzt - 30 * 864e5) < 60_000, "gültig 30 Tage");
  const alt = V.vorsorgeTokenErzeugen(4711, 1_000, jetzt - 10_000);
  const t2 = V.vorsorgeTokenPruefen(alt);
  ok(t2?.art === "person" && t2.abgelaufen === true, "abgelaufener Link wird erkannt (freundliche Seite statt Fehler)");
  const fremd = T.terminTokenErzeugen(4711);
  ok(V.vorsorgeTokenPruefen(fremd) === null, "fremd: ein Termin-Link öffnet die Vorsorge-Seite nicht (eigenes Präfix)");
  ok(T.terminTokenPruefen(tok) === null, "… und ein Vorsorge-Link keine Terminbuchung");
  const [pid, ab, sig] = tok.split(".");
  ok(V.vorsorgeTokenPruefen(`${pid}.${ab}.${sig.slice(0, -1)}${sig.endsWith("0") ? "1" : "0"}`) === null, "gefälschte Signatur → nichts");
  ok(V.vorsorgeTokenPruefen(`4712.${ab}.${sig}`) === null, "andere Person mit fremder Signatur → nichts");
  ok(V.vorsorgeTokenPruefen(`${pid}.${Number(ab) + 1}.${sig}`) === null, "verlängerter Ablauf → nichts");
  ok(["", "abc", "1.2", "0.1799999999000.0f3a", "-1.1799999999000.00000000000000000000000000000000", `${pid}.${ab}.${sig}.x`].every((x) => V.vorsorgeTokenPruefen(x) === null), "Müll und kaputte Formen → nichts");
  const vorschau = V.vorsorgeVorschauLink().split("/gespraech/")[1];
  const tv = V.vorsorgeTokenPruefen(vorschau);
  ok(tv?.art === "vorschau" && !tv.abgelaufen, "Vorschau-Link aus dem Chefbüro ist eine Vorschau (keine Person)");
  ok(V.vorsorgeTokenPruefen(vorschau.replace(/^v\./, "1.")) === null, "aus einer Vorschau wird keine Person");
  ok(/\/gespraech\/4711\.\d{13}\.[0-9a-f]{32}$/.test(V.vorsorgeLink(4711)), "Link-Form /gespraech/<id>.<ablauf>.<signatur>");
  ok(payloadSchwaerzen({ link: V.vorsorgeLink(4711), vorname: "Max" }).link === "[verborgen]", "im Mail-Protokoll ist der Link verborgen (bucht im Namen des Kunden)");
  const idx = lies("server/index.ts");
  ok(idx.includes('.replace(/\\/koop\\/vorsorge\\/[^/?]+/, "/koop/vorsorge/…")') && /koop\\\/\(vorsorge\|partner\)\\\//.test(idx), "im Server-Protokoll steht kein Token und keine Antwort der Seite");
  const routes = lies("server/routes.ts");
  ok(/app\.get\(\['\/vorsorge', '\/vorsorge\/\*', '\/gespraech', '\/gespraech\/\*'\][\s\S]{0,200}noindex, nofollow/.test(routes), "Seite /vorsorge/* mit X-Robots-Tag noindex und ohne Referer");
  ok(/Disallow: \/vorsorge\//.test(lies("client/public/robots.txt")), "robots.txt: /vorsorge/ gesperrt");
  const koopRoute = ohneKommentare(lies("server/routes/fiaon-koop.ts"));
  ok(/vorsorgeDrossel = fensterDrossel\(60, 10 \* 60_000\)/.test(koopRoute) && /vorsorgeSchreibDrossel = fensterDrossel\(20, 10 \* 60_000\)/.test(koopRoute), "Drossel: 60 Aufrufe und 20 Handlungen je IP in 10 Minuten");
  ok(/z\.art === "vorschau"\) return res\.status\(403\)/.test(koopRoute), "die Vorschau speichert und bucht nie (403)");
  ok(/status\(410\)[^\n]*abgelaufen/.test(koopRoute), "abgelaufen antwortet 410 mit eigener Kennung");

  // ═════════════════════════════════════════════════════════════════════════
  console.log("\n2 · Das Kästchen");
  // ═════════════════════════════════════════════════════════════════════════
  const herr = { anrede: "Herr", vorname: "Paul", nachname: "Partner", firma: "" };
  const KOPIE = "Ich möchte ein kostenloses Gespräch über „Krankenzusatz“ mit Herrn Paul Partner, selbstständigem Berater und Partner von FIAON. "
    + "Dafür gibt FIAON meinen Namen, meine Telefonnummer, meine E-Mail-Adresse, mein Thema und den Termin an ihn weiter. "
    + "Er darf mich zu diesem Gespräch anrufen und mir dazu E-Mails schreiben. FIAON erfährt von ihm nur, ob das Gespräch stattgefunden hat. "
    + "Ich kann mein Ja jederzeit für die Zukunft widerrufen, zum Beispiel per E-Mail an support@fiaon.com.";
  ok(S.vorsorgeEinwilligungText(herr, ["zusatz"]) === KOPIE, "Wortlaut buchstabengetreu (E-617: Themen als Liste, Empfänger mit Namen, Rückmeldung an FIAON)", S.vorsorgeEinwilligungText(herr, ["zusatz"]));
  const frau = S.vorsorgeEinwilligungText({ anrede: "Frau", vorname: "Petra", nachname: "Muster", firma: "Muster Vorsorge" }, ["sparen"]);
  ok(frau.includes("mit Frau Petra Muster (Muster Vorsorge), selbstständiger Beraterin und Partnerin von FIAON") && frau.includes("an sie weiter. Sie darf mich"), "Partnerin: Beraterin, mit Geschäftsbezeichnung", frau);
  ok(S.VORSORGE_FASSUNG === "KOOP-EW-SELBST-2026-12-21" && String(S.VORSORGE_FASSUNG) !== KL.KOOP_EINWILLIGUNG_FASSUNG && S.VORSORGE_FASSUNG.length <= 40, "eigene Fassungs-Kennung (passt in fiaon_koop_einwilligungen.fassung)");
  const wl = S.vorsorgeWortlaut(KOPIE, ["wohnsitz_de", "volljaehrig"]);
  ok(wl.startsWith(KOPIE) && /nicht vorangekreuzt/.test(wl) && wl.includes("Ich wohne in Deutschland.") && wl.includes("Ich bin volljährig."), "gespeichert: Wortlaut + wie erteilt + selbst bestätigte Angaben");
  const buchung = ohneKommentare(lies("client/src/pages/vorsorge.tsx"));
  ok(/const \[ja, setJa\] = useState\(false\)/.test(buchung) && /checked=\{ja\}/.test(buchung) && !/defaultChecked/.test(buchung), "Kästchen startet leer (useState(false)), kein defaultChecked");
  ok(/useEffect\(\(\) => \{ setJa\(false\); \}, \[wortlaut\]\)/.test(buchung), "ändert sich der Wortlaut (Thema, Partner, Nachricht), ist das Kästchen wieder leer");
  ok(/einwilligung: ja/.test(buchung) && /vorsorgeEinwilligungText\(p\.partnerFuerText, themen, \{ rolle: p\.rolleRoh, nachricht: mitNachricht \}\)/.test(buchung), "die Seite zeigt den Wortlaut aus shared/ und schickt den Zustand des Kästchens");
  ok(/const \[bestaetigt, setBestaetigt\] = useState<string\[\]>\(\[\]\)/.test(buchung), "Wohnsitz/Volljährigkeit: eigene Kästchen, leer");
  const anzeigeDateien = ["client/src/pages/vorsorge.tsx", "client/src/components/kunde/PartnerGespraechKarte.tsx", "server/lib/fiaon-vorsorge.ts", "server/routes/fiaon-koop.ts"];
  ok(anzeigeDateien.every((d) => !lies(d).includes("Dafür gibt FIAON")), "der Wortlaut steht genau einmal (shared/fiaon-vorsorge.ts), nicht in Seite, Karte oder Server");
  const ohneHaken = await V.vorsorgeBuchen(4711, { einwilligung: "true", angebotId: 1, thema: "x", termin: "x", art: "telefon" }, { quelle: "link", ip: null, userAgent: null });
  ok(!ohneHaken.ok && ohneHaken.status === 400 && /Häkchen/.test(ohneHaken.error), "„true“ als Text ist kein Häkchen → 400, nichts gespeichert (vor jeder Datenbankarbeit)");
  const ohneFeld = await V.vorsorgeBuchen(4711, { angebotId: 1 }, { quelle: "kundenbereich", ip: null, userAgent: null });
  ok(!ohneFeld.ok && ohneFeld.status === 400, "fehlendes Feld → 400");
  const kern = await L.koopKontaktAnlegen(4711, { angebotId: 1, thema: "x", termin: "x", art: "telefon", einwilligung: false, kanal: "kundenbereich" }, { name: "Prüf", agentId: null });
  ok(!kern.ok && kern.code === "einwilligung" && /Kästchen/.test(kern.error), "auch der Kern lehnt ohne Ja ab (Kennung „einwilligung“, Satz der Selbstbuchung)");
  const kernTel = await L.koopKontaktAnlegen(4711, { angebotId: 1, thema: "x", termin: "x", art: "telefon", einwilligung: false }, { name: "Prüf", agentId: null });
  ok(!kernTel.ok && /Ohne ausdrückliches Ja des Kunden/.test(kernTel.error), "der Telefon-Weg behält seinen Satz");
  const kernQ = ohneKommentare(lies("server/lib/fiaon-koop-lieferung.ts"));
  ok(/const kanal: KoopKanal = selbst \? "kundenbereich" : "telefon"/.test(kernQ) && /\$\{kanal\}, \$\{wortlaut\}, \$\{ewFassung\}, \$\{jetzt\}, \$\{wer\.name\}, \$\{wer\.agentId\}, \$\{ip\}, \$\{userAgent\}/.test(kernQ), "Kern speichert Kanal, Wortlaut, Fassung, Zeit, IP und Browser-Kennung (vorher stand „telefon“ fest)");
  ok(/selbst && d\.parameter\.bereich !== "vorsorge"/.test(kernQ) && /slice\(0, selbst \? GESPRAECH_NACHRICHT_MAX : 600\)/.test(kernQ) && /if \(selbst\) return nein\("Bitte lassen Sie Angaben zu Gesundheit/.test(kernQ), "Selbstbuchung nur bei Vorsorge-Partnern; die Nachricht des Kunden ist kurz und ohne heikle Angaben");

  // ═════════════════════════════════════════════════════════════════════════
  console.log("\n3 · Der Kreis — eine reine Regel");
  // ═════════════════════════════════════════════════════════════════════════
  const sauber: import("../shared/fiaon-vorsorge").VorsorgeMerkmale = {
    bezahlt: true, ungekuendigt: true, land: "DE", mailOk: true, telefonOk: true, test: false, vertriebssperre: false, ausgeschlossen: false,
    minderjaehrig: false, werbesperre: false, abgemeldet: false, stopp: false, unzustellbar: false, dsgvo: false, global: false,
    keinInteresse: false, widerrufen: false, kontaktKuerzlich: false, rateUeberfaellig: false, storniert: false, nachStichtag: true, versandt: false, versandtAm: null, erinnert: false,
  };
  ok(S.vorsorgeSperrgrund(sauber) === null && S.vorsorgeEmpfaenger(sauber, "gruen") && S.vorsorgeEmpfaenger(sauber, "gruen_gelb"), "bezahlt, DE, ungekündigt, mit Hinweis → in beiden Kreisen");
  const gelb = { ...sauber, nachStichtag: false };
  ok(!S.vorsorgeEmpfaenger(gelb, "gruen") && S.vorsorgeEmpfaenger(gelb, "gruen_gelb"), "ohne Hinweis bei der Erhebung → nur Grün + Gelb");
  ok(!S.vorsorgeEmpfaenger({ ...sauber, versandt: true }, "gruen") && !S.vorsorgeEmpfaenger({ ...sauber, versandt: true }, "gruen_gelb"), "je Mensch genau eine Mail: schon bekommen → in keinem Kreis");
  const faelle: [string, Partial<typeof sauber>, string][] = [
    ["A/B/C (kein bezahltes Stufenpaket)", { bezahlt: false }, "nicht_bezahlt"],
    ["gekündigt / Vertrag beendet", { ungekuendigt: false }, "gekuendigt"],
    ["Österreich", { land: "AT" }, "ausland"], ["Schweiz", { land: "CH" }, "ausland"], ["anderes Land", { land: "PL" }, "ausland"],
    ["FIAON Global", { global: true }, "global"], ["Werbesperre", { werbesperre: true }, "werbesperre"], ["abgemeldet", { abgemeldet: true }, "abgemeldet"],
    ["„Stopp“", { stopp: true }, "stopp"], ["Vertriebssperre", { vertriebssperre: true }, "vertriebssperre"], ["Testkonto", { test: true }, "test"],
    ["DSGVO", { dsgvo: true }, "dsgvo"], ["minderjährig", { minderjaehrig: true }, "minderjaehrig"], ["ohne Mail", { mailOk: false }, "ohne_mail"],
    ["ohne Telefon", { telefonOk: false }, "ohne_telefon"], ["unzustellbar", { unzustellbar: true }, "unzustellbar"],
    ["„kein Interesse“", { keinInteresse: true }, "kein_interesse"], ["Widerruf", { widerrufen: true }, "widerrufen"],
    ["Partner-Kontakt in 6 Monaten", { kontaktKuerzlich: true }, "kontakt"], ["Rate überfällig", { rateUeberfaellig: true }, "rate_ueberfaellig"],
    ["Telefonkartei storniert", { storniert: true }, "storniert"], ["ausgeschlossen (Stufe −1)", { ausgeschlossen: true }, "ausgeschlossen"],
  ];
  for (const [name, aend, grund] of faelle) {
    const m = { ...sauber, ...aend };
    ok(S.vorsorgeSperrgrund(m) === grund && !S.vorsorgeEmpfaenger(m, "gruen") && !S.vorsorgeEmpfaenger(m, "gruen_gelb"), `nie: ${name} (Grund „${grund}“)`, S.vorsorgeSperrgrund(m));
  }
  // E-617: der dritte Kreis und die eine Erinnerung
  ok(S.vorsorgeEmpfaenger({ ...sauber, rateUeberfaellig: true }, "alle") && !S.vorsorgeEmpfaenger({ ...sauber, rateUeberfaellig: true, werbesperre: true }, "alle") && !S.vorsorgeEmpfaenger({ ...sauber, ungekuendigt: false }, "alle"), "Kreis „alle“: überfällige Rate hält nicht auf, jede andere Sperre schon");
  const jetztE = new Date("2026-12-21T10:00:00Z"); const vorT = (t: number) => new Date(jetztE.getTime() - t * 864e5).toISOString();
  ok(S.vorsorgeErinnerungFaellig({ ...sauber, versandt: true, versandtAm: vorT(8) }, "gruen", jetztE) && !S.vorsorgeErinnerungFaellig({ ...sauber, versandt: true, versandtAm: vorT(6) }, "gruen", jetztE) && !S.vorsorgeErinnerungFaellig({ ...sauber, versandt: true, versandtAm: vorT(25) }, "gruen", jetztE)
    && !S.vorsorgeErinnerungFaellig({ ...sauber, versandt: true, versandtAm: vorT(8), erinnert: true }, "gruen", jetztE) && !S.vorsorgeErinnerungFaellig({ ...sauber, versandt: true, versandtAm: vorT(8), kontaktKuerzlich: true }, "gruen", jetztE) && !S.vorsorgeErinnerungFaellig(sauber, "gruen", jetztE), "Erinnerung: genau eine, 7 bis 21 Tage nach der ersten Mail, nie nach Termin oder Nein");
  ok(["", "DE", "deu", " Deutschland ", "germany"].every((l) => S.vorsorgeLandOk(l)) && !["AT", "CH", "AUT", "ÖSTERREICH", "LI"].some((l) => S.vorsorgeLandOk(l)), "Land: Deutschland oder kein Hinweis — AT/CH nie");
  ok(Object.keys(S.VORSORGE_SPERRGRUND_TEXT).length === 21 && faelle.every(([, , g]) => g in S.VORSORGE_SPERRGRUND_TEXT), "jeder Sperrgrund hat einen Satz für das Chefbüro");
  ok(S.vorsorgeKreisAus("gruen_gelb") === "gruen_gelb" && S.vorsorgeKreisAus(" GRUEN_GELB ") === "gruen_gelb" && S.vorsorgeKreisAus("alle") === "alle" && S.vorsorgeKreisAus("jeder") === "gruen" && S.vorsorgeKreisAus(undefined) === "gruen", "Kreis: unbekannt heißt der engere („gruen“)");
  const leerE = S.vorsorgeEinstellungenAus({});
  ok(leerE.an === false && leerE.kreis === "gruen" && leerE.freigabe === null, "Vorgabe AUS: ohne Zeile geht nichts raus");
  ok(S.vorsorgeEinstellungenAus({ vorsorge_mail_an: "1" }).an && S.vorsorgeEinstellungenAus({ vorsorge_mail_an: " 1 " }).an
    && !S.vorsorgeEinstellungenAus({ vorsorge_mail_an: "true" }).an && !S.vorsorgeEinstellungenAus({ vorsorge_mail_an: "ja" }).an, "nur „1“ schaltet ein");
  const fg = S.vorsorgeEinstellungenAus({ vorsorge_mail_freigabe: JSON.stringify({ am: "2026-11-09T10:00:00.000Z", von: "Prüf", kreis: "gruen_gelb" }) });
  ok(fg.freigabe?.kreis === "gruen_gelb" && fg.freigabe.von === "Prüf" && fg.freigabe.angehaltenAm === null, "Freigabe merkt wer, wann, welcher Kreis");
  const rueck = { mail6h: false, werbung20h: false, fehlversuch24h: false, fehlversuche: 0 };
  ok(S.vorsorgeHeuteNicht(rueck) === null && !!S.vorsorgeHeuteNicht({ ...rueck, mail6h: true }) && !!S.vorsorgeHeuteNicht({ ...rueck, werbung20h: true })
    && !!S.vorsorgeHeuteNicht({ ...rueck, fehlversuch24h: true }) && !!S.vorsorgeHeuteNicht({ ...rueck, fehlversuche: 3 }), "Rücksicht: andere Mail 6 h, Werbung 20 h, Fehlversuch 24 h, höchstens drei Versuche");
  const sql = E.merkmaleSql({ personenParam: "$1", mitRaten: true, mitKartei: true });
  const brauchtSql = ["a.payment_status = 'paid'", "= 'konto'", "a.refunded_at IS NULL", "FIAON-TEST%", "fiaon_global_angebote", "werbung_gesperrt_am", "abgemeldet_am",
    "strecke_stopp = 'abgemeldet'", "'gebounct', 'blockiert', 'spam'", "bounce_am", "gdpr_deleted_at", "ist_test_am", "is_blocked", "priority_tier",
    "fiaon_koop_einwilligungen", "'abgelehnt'", "widerrufen_am", "fiaon_koop_kontakte", "fiaon_abo_raten", "fiaon_telefonkartei_storno",
    "2026-09-02T12:35:00+02:00", "'vorsorge_ueberblick'", "INTERVAL '6 hours'", "INTERVAL '20 hours'", "INTERVAL '24 hours'", "'auskunft_angebot'", "'rueckhol%'",
    "a.person_id = ANY($1::int[])", "INTERVAL '18 years'"];
  const fehltSql = brauchtSql.filter((x) => !sql.includes(x));
  ok(!fehltSql.length, "die Fakten-Abfrage trägt jede Regel (Grundmenge bezahlt, Sperren, Partner, Rate, Kartei, Stichtag, Rücksicht)", fehltSql);
  ok(!/claimed_paid|pending_payment/.test(sql), "Grundmenge nur „paid“ — „Zahlung gemeldet“ (A) und offene Anträge (B) gar nicht erst darin");
  ok(!E.merkmaleSql({ mitRaten: false, mitKartei: false }).includes("fiaon_abo_raten") && E.merkmaleSql({ mitRaten: false, mitKartei: false }).includes("FALSE AS rate_ueberfaellig"), "fehlt die Ratentabelle (lokal), steht dort FALSE statt eines Fehlers");
  let wirft = false; try { E.merkmaleSql({ personenParam: "1; DROP TABLE x", mitRaten: false, mitKartei: false }); } catch { wirft = true; }
  ok(wirft, "Personen-Filter nimmt nur „$n“ — nie freien Text");
  const mensch = E.menschAus({ person_id: 7, ref: "FIAON-PRUEF-1", vorname: "Klara", nachname: "Kundin", email: "klara@pruefstand.test", land: "DE", bezahlt: true, ungekuendigt: true, mail_ok: true, telefon_ok: true, nach_stichtag: false, versandt: false, fehlversuche: "2" });
  ok(mensch.merkmale.bezahlt && !mensch.merkmale.test && mensch.ruecksicht.fehlversuche === 2 && S.vorsorgeEmpfaenger(mensch.merkmale, "gruen_gelb") && !S.vorsorgeEmpfaenger(mensch.merkmale, "gruen"), "Zeile → Fakten → dieselbe Entscheidung");

  // ═════════════════════════════════════════════════════════════════════════
  console.log("\n4 · Die Mail „Ihr Vorsorge-Überblick“");
  // ═════════════════════════════════════════════════════════════════════════
  const ev = E.VORSORGE_EVENT;
  ok(ev === "vorsorge_ueberblick" && motor.hatVorlage(ev) && motor.ABMELDEPFLICHT.has(ev), "Vorlage im Mailwerk-Motor, Abmeldepflicht");
  const abs = motor.absenderFuer(ev);
  ok(abs.name === "FIAON Welcome" && abs.email === "welcome@fiaon.com", "Absender welcome@ (FIAON Welcome)");
  const reg = MAKE_EVENT_REGISTRY.find((e) => e.type === ev);
  ok(!!reg && /abmelde_url/.test(JSON.stringify(reg.example)) && /link/.test(JSON.stringify(reg.example)), "im Register mit Beispiel (link, abmelde_url)");
  const beispiel = reg!.example as Record<string, unknown>;
  const m = motor.mailRendern(ev, beispiel)!;
  ok(m && m.fehlend.length === 0 && !m.knopfEntfallen, "Beispiel füllt jeden Platzhalter und den Knopf", m?.fehlend);
  ok(m.html.includes(`href="${beispiel.link}"`) && /Meine Themenseite öffnen/.test(m.html), "Knopf zur persönlichen Seite");
  ok(m.html.includes(`href="${beispiel.abmelde_url}"`) && m.text.includes(`Abmelden: ${beispiel.abmelde_url}`), "persönlicher Abmeldelink im HTML-Fuß und im Text-Teil");
  ok(/mail\/signatur\/mara\.png/.test(m.html) && /Mara Lindner/.test(m.html) && /Digitale Assistentin/.test(m.html) && /FIAON Welcome-Team/.test(m.html), "Maras Karte (Bild, Name, digitale Assistentin, Welcome-Team)");
  ok(/Mara Lindner\nDigitale Assistentin · FIAON Welcome-Team/.test(m.text), "Unterschrift auch im Text-Teil");
  ok(m.betreff === "Eine Stunde nur für Ihre Pläne", "Betreff", m.betreff);
  const { WIDERSPRUCH_SATZ } = await import("../server/mail/vorlagen/auskunft-verkauf");
  ok(m.text.includes(WIDERSPRUCH_SATZ), "Widerspruchs-Hinweis bei jeder Verwendung (§ 7 Abs. 3 Nr. 4 UWG)");
  const { KARTE_SATZ } = await import("../server/mail/geruest");
  ok(!m.html.includes(KARTE_SATZ) && !m.text.includes(KARTE_SATZ), "kein Karten-Block (sein Satz trägt den Bank-Vorbehalt)");
  const leserText = `${m.betreff}\n${motor.VORLAGEN[ev].preheader}\n${m.text}`;
  const wand = vorsorgeMailWand(leserText);
  ok(wand.length === 0, "Wortwand: kein „bis zu“, kein Bank-Satz, keine Chancen/Finanzierung/Kredit, FIAON empfiehlt nichts, Sie-Form, Hauswand", wand);
  ok(!/Herrn? |Frau [A-ZÄÖÜ]/.test(m.text.replace("Guten Tag Max Mustermann", "")) && !/\{\{params\.(partner|berater)/.test(JSON.stringify(motor.VORLAGEN[ev])), "kein Partnername in der Mail (erst auf der Seite)");
  ok(/\bSie\b/.test(m.text) && !/Antworte einfach/.test(m.html), "Sie-Form bis in den Fuß");
  const me = motor.mailRendern(E.VORSORGE_ERINNERUNG_EVENT, beispiel)!;
  ok(me && me.fehlend.length === 0 && motor.ABMELDEPFLICHT.has(E.VORSORGE_ERINNERUNG_EVENT) && me.text.includes(WIDERSPRUCH_SATZ) && vorsorgeMailWand(`${me.betreff}\n${me.text}`).length === 0 && F.istWerbungImmer(E.VORSORGE_ERINNERUNG_EVENT), "E-617: die Erinnerung trägt dieselben Pflichten (Abmeldelink, Widerspruch, Wortwand, Werbung immer)", vorsorgeMailWand(`${me?.betreff}\n${me?.text}`));
  // Rot-Proben: Die Wand muss rot werden können (AGENTS.md).
  ok(vorsorgeMailWand("Bis zu drei Termine frei.").length > 0, "Rot-Probe: „bis zu“ fällt");
  ok(vorsorgeMailWand("Mit der passenden Absicherung erhöhen Sie Ihre Finanzierungschancen.").length > 0, "Rot-Probe: Absicherung + Finanzierungschancen fällt");
  ok(vorsorgeMailWand("Über Ihre Karte entscheidet am Ende die Bank.").length > 0, "Rot-Probe: Bank-Satz fällt");
  ok(vorsorgeMailWand("FIAON empfiehlt Ihnen eine Rentenversicherung.").length > 0 && vorsorgeMailWand("FIAON berät nicht und empfiehlt keine Produkte.").length === 0, "Rot-Probe: „FIAON empfiehlt“ fällt, „empfiehlt keine Produkte“ nicht");
  ok(vorsorgeMailWand("Hier kannst du deinen Termin buchen.").length > 0, "Rot-Probe: Du-Form fällt");
  const ohneAbmelden = motor.mailRendern(ev, { ...beispiel, abmelde_url: "" })!;
  ok(ohneAbmelden.fehlend.includes("abmelde_url") && !/Hier abmelden/.test(ohneAbmelden.html), "ohne Abmeldelink: Zeile weg und als Lücke gemeldet (die Tür lehnt dann ab)");
  const mw = ohneKommentare(lies("server/make-webhook.ts"));
  ok(/ABMELDEPFLICHT\.has\(eventType\) && !String\(payload\.abmelde_url/.test(mw), "Tür: Werbe-Mail ohne Abmeldelink geht nicht raus");
  const vor = brevo.length;
  const d1 = await motor.mailDirektSenden(ev, { ...beispiel, email: "pruef@pruefstand.test" });
  const gesendet = brevo[vor];
  ok(d1.ok && gesendet && gesendet.headers["List-Unsubscribe"]?.includes(String(beispiel.abmelde_url)) && /mailto:welcome@fiaon\.com/.test(gesendet.headers["List-Unsubscribe"] ?? "")
    && gesendet.headers["List-Unsubscribe-Post"] === "List-Unsubscribe=One-Click", "One-Click-Kopfzeilen List-Unsubscribe / List-Unsubscribe-Post (Brevo abgefangen)", gesendet?.headers);
  const nl = await E.vorsorgeNutzlast({ personId: 4711, email: "klara@pruefstand.test", vorname: "Klara", nachname: "Kundin" });
  ok(String(nl.link).includes("/gespraech/4711.") && String(nl.abmelde_url).includes("/api/fiaon/abmelden/p/4711.") && nl.person_id === 4711, "Nutzlast: persönlicher Link und persönlicher Abmeldelink");
  const nv = await E.vorsorgeNutzlast({ personId: 4711, email: "klara@pruefstand.test", vorname: "Klara", nachname: "Kundin" }, { vorschau: true, an: "test@pruefstand.test" });
  ok(nv.email === "test@pruefstand.test" && String(nv.link).includes("/gespraech/v.") && String(nv.abmelde_url).includes("/gespraech/v.") && !("person_id" in nv), "Vorschau/Prüfversand: kein Kundenlink, keine fremde Abmeldung, an die Testadresse");

  // ═════════════════════════════════════════════════════════════════════════
  console.log("\n5 · Der Takt");
  // ═════════════════════════════════════════════════════════════════════════
  ok(S.VORSORGE_TAGESDECKEL === 60 && S.VORSORGE_LAEUFE_JE_TAG === 20 && S.VORSORGE_TAKT_MINUTEN === 30, "Deckel 60, 20 Läufe (09:00 … 18:30), alle 30 Minuten");
  ok(!S.vorsorgeSendezeit(berlin("2026-11-10", "08:59")) && S.vorsorgeSendezeit(berlin("2026-11-10", "09:00")) && S.vorsorgeSendezeit(berlin("2026-11-10", "18:59")) && !S.vorsorgeSendezeit(berlin("2026-11-10", "19:00")), "Fenster 09:00–18:59 Berlin (Winterzeit)");
  ok(!S.vorsorgeSendezeit(berlin("2026-07-10", "08:59", true)) && S.vorsorgeSendezeit(berlin("2026-07-10", "09:00", true)) && !S.vorsorgeSendezeit(berlin("2026-07-10", "19:00", true)), "… und in der Sommerzeit");
  ok(!S.vorsorgeSendezeit(new Date(Number.NaN)), "unlesbare Uhr heißt Nachtruhe");
  ok(S.vorsorgeLaufDeckel(60, berlin("2026-11-10", "09:00")) === 3 && S.vorsorgeLaufDeckel(57, berlin("2026-11-10", "09:30")) === 3, "gleichmäßig: 3 je Lauf");
  ok(S.vorsorgeLaufDeckel(60, berlin("2026-11-10", "08:30")) === 0 && S.vorsorgeLaufDeckel(60, berlin("2026-11-10", "19:05")) === 0 && S.vorsorgeLaufDeckel(0, berlin("2026-11-10", "12:00")) === 0, "außerhalb des Fensters oder ohne Rest: 0");
  ok(S.vorsorgeLaufDeckel(60, berlin("2026-11-10", "18:00")) === 8, "Freigabe um 18 Uhr: höchstens 8 in einem Lauf (nicht 57)");
  let rest = 60, summe = 0, maxLauf = 0;
  for (let i = 0; i < 24; i++) {
    const min = 9 * 60 + 7 + i * 30;
    const d = berlin("2026-11-10", `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`);
    const n = S.vorsorgeLaufDeckel(rest, d);
    summe += n; rest -= n; maxLauf = Math.max(maxLauf, n);
  }
  ok(summe === 60 && maxLauf <= 8, `ein ganzer Tag (Läufe um :07/:37): genau 60, höchstens ${maxLauf} je Lauf`);
  rest = 60; summe = 0;
  for (let i = 0; i < 20; i++) { const n = S.vorsorgeLaufDeckel(rest, berlin("2026-11-10", `${String(9 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`)); summe += n; rest -= n; }
  ok(summe <= S.VORSORGE_TAGESDECKEL, "der Tagesdeckel wird nie überschritten");
  const takt = ohneKommentare(lies("server/lib/fiaon-vorsorge-einladung.ts"));
  ok(/if \(!opts\.trocken && !e\.an\) return leer\(/.test(takt) && /const nochAn = async \(\): Promise<boolean> => \(await vorsorgeEinstellungen\(\)\)\.an/.test(takt) && /if \(!\(await nochAn\(\)\)\)/.test(takt), "ohne Freigabe nichts; „Anhalten“ wirkt vor jeder Mail");
  ok(/const nein = await vorsorgeSperre\(f\.personId, e\.kreis, f\.mailArt\)/.test(takt) && /versendenUndProtokollieren\(vorsorgeEventFuer\(f\.mailArt, e\.kreis\), nutzlast, \{\s*personId: f\.personId, verlaufRef: f\.ref/.test(takt), "vor jeder Mail die Sperren frisch; Versand mit Protokoll und Akte-Verlauf");
  ok(/vorsorgeLaufPlatz\(e\.kreis, rest, opts\.jetzt\)/.test(takt) && /const tagesdeckel = vorsorgeTagesdeckel\(e\.kreis\);\s*const rest = Math\.max\(0, tagesdeckel - heute\)/.test(takt), "Takt rechnet mit Tagesdeckel und gleichmäßigem Lauf-Deckel");
  ok(/tageslauf\('vorsorge_mail', async \(\) => await \(await import\('\.\/lib\/fiaon-vorsorge-einladung'\)\)\.vorsorgeTakt\(\), 30 \* 60 \* 1000/.test(routes), "im Tageslauf alle 30 Minuten");

  // ═════════════════════════════════════════════════════════════════════════
  console.log("\n5b · E-655: der große Kreis „privat“ und die Mail „Bonität stärken“");
  // ═════════════════════════════════════════════════════════════════════════
  {
    const lead = { ...sauber, bezahlt: false, nachStichtag: false, land: "DE", landHinweis: "DE" };
    ok(S.vorsorgeKreisAus("privat") === "privat" && S.vorsorgeEmpfaenger(lead, "privat") && !(["gruen", "gruen_gelb", "alle"] as const).some((k) => S.vorsorgeEmpfaenger(lead, k)), "Lead ohne Paket: nur im Kreis „privat“, in keinem alten Kreis");
    ok(S.vorsorgeEmpfaenger({ ...sauber, rateUeberfaellig: true }, "privat"), "zahlende Kunden gehören dazu, auch mit überfälliger Rate");
    const nie: [string, object, string][] = [
      ["abgemeldet", { abgemeldet: true }, "abgemeldet"], ["Werbesperre", { werbesperre: true }, "werbesperre"], ["„Stopp“", { stopp: true }, "stopp"], ["gekündigt oder storniert", { ungekuendigt: false }, "gekuendigt"],
      ["DSGVO-Löschung", { dsgvo: true }, "dsgvo"], ["Testkonto", { test: true }, "test"], ["Global", { global: true }, "global"], ["minderjährig", { minderjaehrig: true }, "minderjaehrig"],
      ["unzustellbar", { unzustellbar: true }, "unzustellbar"], ["Vertriebssperre", { vertriebssperre: true }, "vertriebssperre"], ["ohne Telefon", { telefonOk: false }, "ohne_telefon"],
      ["Österreich", { land: "AT", landHinweis: "AT" }, "ausland"], ["„DE“ im Antrag, österreichische Nummer", { landHinweis: "AT" }, "ausland"], ["Schweizer Nummer", { landHinweis: "CH" }, "ausland"], ["Land unbekannt", { land: "", landHinweis: "" }, "land_offen"], ["„kein Interesse“", { keinInteresse: true }, "kein_interesse"],
    ];
    for (const [name, aend, grund] of nie) { const m = { ...lead, ...aend }; ok(S.vorsorgeSperrgrund(m, "privat") === grund && !S.vorsorgeEmpfaenger(m, "privat"), `nie an Leads: ${name}`, S.vorsorgeSperrgrund(m, "privat")); }
    ok(!S.vorsorgeEmpfaenger({ ...lead, versandt: true }, "privat") && !S.vorsorgeErinnerungFaellig({ ...lead, versandt: true, versandtAm: vorT(8) }, "privat", jetztE), "genau eine Mail, keine Erinnerung");
    ok(E.vorsorgeEventFuer("erste", "privat") === "vorsorge_bonitaet" && E.vorsorgeEventFuer("erste", "alle") === "vorsorge_ueberblick" && E.vorsorgeEventFuer("erinnerung", "alle") === "vorsorge_erinnerung", "je Kreis genau ein Text");
    // Takt und Bremse
    const um = (z: string) => berlin("2026-12-28", z);
    ok(S.vorsorgeLaufPlatz("privat", 1500, um("20:15")) === 300 && S.vorsorgeLaufPlatz("privat", 120, um("20:15")) === 120 && S.vorsorgeLaufPlatz("privat", 1500, um("21:30")) === 0 && S.vorsorgeLaufPlatz("privat", 1500, um("08:59")) === 0, "Portionen von 300, 09:00 bis 21:30 Uhr");
    ok(S.vorsorgeTagesdeckel("privat") === 1500 && S.vorsorgeTagesdeckel("alle") === 60 && S.vorsorgeSendezeitFuer("alle", um("20:15")) === false && S.vorsorgeLaufPlatz("alle", 60, um("12:00")) === S.vorsorgeLaufDeckel(60, um("12:00")), "alte Kreise unverändert: 60 am Tag bis 19 Uhr");
    ok(S.vorsorgeBremse({ versandt: 300, ruecklaeufer: 16, spam: 0 }) !== null && S.vorsorgeBremse({ versandt: 300, ruecklaeufer: 15, spam: 0 }) === null && S.vorsorgeBremse({ versandt: 50, ruecklaeufer: 9, spam: 0 }) === null && S.vorsorgeBremse({ versandt: 10, ruecklaeufer: 0, spam: 3 }) !== null, "Bremse: über 5 % Rückläufer ab 100 Mails oder drei Spam-Meldungen halten an");
    ok(/const bremse = opts\.trocken \? null : vorsorgeBremse\(await vorsorgeZustellung\(\)\);\s*if \(bremse\) \{ await vorsorgeAnhalten\(/.test(takt), "die Bremse schaltet wirklich ab");
    // Fakten
    const mitLeads = E.merkmaleSql({ mitRaten: true, mitKartei: true, privat: true }); const ohneLeads = E.merkmaleSql({ mitRaten: true, mitKartei: true });
    ok(/vs_frei AS/.test(mitLeads) && !/vs_frei/.test(ohneLeads) && !/fiaon_leads l WHERE/.test(ohneLeads), "Leads und offene Anträge nur, wenn der große Kreis gefragt ist");
    ok((mitLeads.match(/event IN \('vorsorge_ueberblick', 'vorsorge_bonitaet'\)/g) ?? []).length === 5, "wer EINE Einladung hat, bekommt keine zweite — egal welche");
    ok(/kind, 'private'\) = 'private'/.test(mitLeads) && /NOT ILIKE 'test%'/.test(mitLeads), "nur Privatpersonen, keine Test-Importe");
    // Mail
    const { bonitaetMailWand } = await import("../server/mail/vorlagen/vorsorge-wand");
    const bev = E.VORSORGE_BONITAET_EVENT;
    const bn = { email: "k@pruefstand.test", person_id: 4711, vorname: "Max", nachname: "Mustermann", anrede: E.vorsorgeAnrede("Max", "Mustermann"), link: V.vorsorgeLink(4711), abmelde_url: "https://www.fiaon.com/api/fiaon/abmelden/p/4711.0f3a9b7c2e4d", entgelt_satz: E.VORSORGE_ENTGELT.ohne };
    const bm = motor.mailRendern(bev, bn as any)!;
    ok(motor.hatVorlage(bev) && motor.ABMELDEPFLICHT.has(bev) && F.istWerbungImmer(bev) && bm.fehlend.length === 0 && bm.text.includes(WIDERSPRUCH_SATZ) && bm.html.includes(bn.abmelde_url) && bm.html.includes("/gespraech/"), "Vorlage im Motor, Abmeldelink, Widerspruchs-Satz, Werbung immer", bm.fehlend);
    const btext = `${bm.betreff}\n${motor.VORLAGEN[bev].preheader}\n${bm.text}`;
    ok(bonitaetMailWand(btext).length === 0, "Wortwand sauber", bonitaetMailWand(btext));
    ok(/Privatkredit/.test(btext) && /Bonität/.test(btext) && /Kreditaufnahme kostet Geld/.test(btext) && /Guten Tag Max Mustermann, hier ist Mara/.test(btext), "Thema, Warnhinweis und Anrede stehen da");
    const wo = (s: string) => bm.html.indexOf(s);
    ok(wo("Kostenlosen Termin aussuchen") > 0 && wo("Kostenlosen Termin aussuchen") < wo("Wohin fließt Ihr Geld?") && wo("Wohin fließt Ihr Geld?") < wo("selbstständiger Partner") && (bm.html.match(/Kostenlosen Termin aussuchen/g) ?? []).length === 1 && bm.text.indexOf("Kostenlosen Termin aussuchen: http") < bm.text.indexOf("Wohin fließt"), "der Knopf steht gleich nach dem Einstieg, genau einmal, in HTML und Text");
    ok(!/Eine Stunde|60 Minuten/.test(btext), "keine Dauer in der Mail (die kommt aus den Zeiten des Partners)");
    const bmit = motor.mailRendern(bev, { ...bn, entgelt_satz: E.VORSORGE_ENTGELT.mit } as any)!; const bohne = motor.mailRendern(bev, { ...bn, entgelt_satz: undefined } as any)!;
    ok(bm.text.includes("bekommt dafür keine Provision") && !/festen Betrag/.test(bm.html) && bmit.html.includes("festen Betrag je Termin") && bmit.text.includes("festen Betrag je Termin") && bohne.fehlend.includes("entgelt_satz"), "was FIAON vom Partner bekommt, steht je nach Vertragsstand da; fehlt der Satz, zählt er als Lücke");
    const rot = (t: string) => bonitaetMailWand(`${btext}\n${t}`).length > 0;
    ok(rot("Mit einer Versicherung bekommen Sie leichter einen Kredit.") && rot("Ihr Kredit ist bewilligt.") && rot("So steigt Ihr Score.") && rot("Über den Kredit entscheidet die Bank.") && rot("Bis zu 25.000 Euro.") && bonitaetMailWand(btext.replace(/Kredite werden in diesem Gespräch nicht vermittelt\./, "")).length > 0, "Rot-Proben: Kopplung, Zusage, Score, Bank-Satz, „bis zu“, fehlende Klarstellung");
    ok(E.vorsorgeAnrede("max", "MÜLLER-LÜDENSCHEIDT") === "Guten Tag Max Müller-Lüdenscheidt" && E.vorsorgeAnrede("Max", "") === "Guten Tag" && E.vorsorgeAnrede("🔥🔥", "x1") === "Guten Tag" && E.vorsorgeAnrede("Ana-María", "O'Neil") === "Guten Tag Ana-María O'Neil", "Anrede: klein geschriebene Namen werden sauber, Fantasienamen fallen weg");
    // Seite
    const vs = ohneKommentare(lies("server/lib/fiaon-vorsorge.ts"));
    ok((vs.match(/await darfTerminseite\(personId, /g) ?? []).length === 3 && (vs.match(/await hatBezahltesPaket\(personId\)/g) ?? []).length === 1 && /if \(kontext === "karte"\) return false;/.test(vs) && /event IN \('vorsorge_ueberblick', 'vorsorge_bonitaet'\) AND status = 'versandt'/.test(vs), "buchen darf, wer zahlt oder unsere Einladung wirklich bekommen hat — die Karte bleibt den Zahlenden");
    ok(/vorsorgeTuerSperre\(personId, eventType === "vorsorge_erinnerung" \? "erinnerung" : "erste", eventType\)/.test(mw), "die Tür kennt den Text: im falschen Kreis geht nichts");
  }

  // ═════════════════════════════════════════════════════════════════════════
  console.log("\n5c · Speicher: Datums-Formatierer werden geteilt, nicht je Aufruf angelegt (28.12.2026)");
  {
    const zeit = readFileSync("server/lib/fiaon-time.ts", "utf8");
    ok(!/^[ \t]+.*new Intl\.DateTimeFormat\(/m.test(zeit.replace(/^\s*\/\/.*$/gm, "")), "fiaon-time.ts: kein neuer Formatierer innerhalb einer Funktion");
    const Z = await import("../server/lib/fiaon-time"); const S = await import("../shared/fiaon-vorsorge");
    const Echt = Intl.DateTimeFormat; let neu = 0;
    (Intl as any).DateTimeFormat = new Proxy(Echt, { construct(z, w) { neu++; return Reflect.construct(z, w); }, apply(z, s, w) { neu++; return Reflect.apply(z, s, w); } });
    try {
      for (let i = 0; i < 200; i++) { const b = Z.berlinZeitpunkt("2027-01-04", 540 + i); Z.formatBerlin(b); Z.berlinToday(b); Z.berlinDatum(b); S.vorsorgeBerlinMinuten(b); }
    } finally { (Intl as any).DateTimeFormat = Echt; }
    ok(neu === 0, "200 Termine durchgerechnet: kein einziger neuer Formatierer", neu);
  }

  console.log("\n6 · Tür, Verdrahtung, Texte");
  // ═════════════════════════════════════════════════════════════════════════
  ok(/\(eventType === "vorsorge_ueberblick" \|\| eventType === "vorsorge_erinnerung" \|\| eventType === "vorsorge_bonitaet"\)\) \{\s*let sperre: string \| null;[\s\S]{0,400}vorsorgeTuerSperre\(personId, [^)]*\)[\s\S]{0,120}catch \(e\) \{\s*sperre = `Sperre: Prüfung nicht möglich/.test(mw), "Tür: ohne Freigabe/Kreis/Sperrprüfung keine Mail — bei einer Störung geschlossen");
  ok(/"agent_auszahlungsplan_stand", "vorsorge_ueberblick", "vorsorge_erinnerung", "vorsorge_bonitaet"\]\.includes\(eventType\)/.test(mw), "nur über den Motor (Make kennt die Mail nicht)");
  ok(/"lead_application_link", "vorsorge_ueberblick", "vorsorge_erinnerung", "vorsorge_bonitaet",/.test(mw), "Global-Wand je Mensch (PRIVATLINIE_PERSON)");
  ok(F.istWerbungImmer(ev), "Werbung immer: auch von Hand nie an eine Werbesperre");
  ok(/"konto_karte_einladung",\s*\/\/[^\n]*\n[^\n]*\n\s*"vorsorge_ueberblick", "vorsorge_erinnerung", "vorsorge_bonitaet",\s*\];/.test(lies("server/lib/fiaon-auskunft-verkauf.ts")), "der Auskunft-Takt wartet 20 h nach dieser Werbemail (und umgekehrt)");
  const tuer = ohneKommentare(lies("server/lib/fiaon-vorsorge-einladung.ts"));
  ok(/if \(!e\.an\) return "Sperre: Die Mail „Ihr Vorsorge-Überblick“ ist nicht freigegeben/.test(tuer) && /werbungVerboten\(await menschSperre\(personId\)\)/.test(tuer) && /k\.sperren\.length/.test(tuer), "Tür prüft Freigabe, Kreis, koopKandidat und die Werbe-Regel des Menschen");
  const mailwerk = ohneKommentare(lies("server/routes/fiaon-mailwerk.ts"));
  ok(["/chef/mailwerk/vorsorge\"", "/chef/mailwerk/vorsorge/vorschau", "/chef/mailwerk/vorsorge/pruefversand", "/chef/mailwerk/vorsorge/freigeben", "/chef/mailwerk/vorsorge/anhalten"].every((p) => mailwerk.includes(p))
    && (mailwerk.match(/requireChef\("geschaeftsfuehrung"\)/g) ?? []).length >= 7 && (mailwerk.match(/requireChef\("inhaber"\)/g) ?? []).length === 2 && /router\.post\("\/chef\/mailwerk\/vorsorge\/seite", requireChef\("inhaber"\)/.test(mailwerk), "Chefbüro › Mailwerk: Stand, Vorschau, Prüfversand, Anhalten — Leitung; Freigeben und Seite öffnen — Inhaber");
  ok(/chefProtokoll\(req, "vorsorge-mail:freigabe"/.test(mailwerk) && /chefProtokoll\(req, "vorsorge-mail:anhalten"/.test(mailwerk), "wer freigibt oder anhält, steht im Protokoll");
  const vorschauFn = takt.slice(takt.indexOf("export async function vorsorgeVorschau("), takt.indexOf("export async function vorsorgePruefversand("));
  ok(vorschauFn.length > 100 && /mailRendern\(event,/.test(vorschauFn) && !/mailDirektSenden|versendenUndProtokollieren|fetch\(/.test(vorschauFn), "die Vorschau rendert nur — kein Versandaufruf");
  const neueWege = mailwerk.slice(mailwerk.indexOf("async function chefName"));
  ok(neueWege.length > 100 && !/mailDirektSenden|versendenUndProtokollieren/.test(neueWege), "die Chefbüro-Wege selbst senden nichts (Prüfversand nur über vorsorgePruefversand an die Testadresse)");
  const karte = ohneKommentare(lies("client/src/components/admin/MailwerkVorsorge.tsx"));
  ok(/window\.confirm\(frage\)/.test(karte) && /Höchstens \$\{stand!\.takt\[kreis\]\.deckel\} am Tag/.test(karte) && /data-mailwerk-vorsorge/.test(karte), "Karte: Grenze und Zahl VOR dem Klick, Rückfrage beim Freigeben");
  ok(/RUNDGANG_MAILWERK/.test(lies("client/src/pages/agent/rundgaenge.ts")) && /<Rundgang raum="mailwerk"/.test(lies("client/src/components/admin/ChefMailwerk.tsx")) && /data-mailwerk-vorsorge/.test(lies("client/src/pages/agent/rundgaenge.ts")), "Rundgang des Raums mitgezogen (mit dem Vorsorge-Schritt)");
  ok(/<Route path="\/vorsorge\/:token" component=\{VorsorgePage\} \/>/.test(lies("client/src/App.tsx")) && /<Route path="\/gespraech\/:token" component=\{VorsorgePage\} \/>/.test(lies("client/src/App.tsx")), "Seite /gespraech/:token und /vorsorge/:token (alte Mails) im Client");
  ok(/href=\{lage\.seite\}/.test(lies("client/src/components/kunde/PartnerGespraechKarte.tsx")), "Kundenbereich-Karte führt auf dieselbe Terminseite");

  // Kanal-Texte (rein): Partnerbrief und Kundenbestätigung
  const d = { ref: "FIAON-IA-KPRUEF1", fassung: "IA-KOOP-2026-10-16-A", partner: { ...herr, art: "unternehmer", strasse: "Teststraße 1", plz: "10115", ort: "Berlin", land: "DE", email: "paul@pruefstand.test", telefon: "" }, parameter: koopParameterAus({}), gueltigBis: "2026-12-31" } as any;
  const k = { vorname: "Klara", nachname: "Kundin", telefon: "+49 170 0000001", email: "klara@pruefstand.test", thema: "Krankenzusatzversicherung", termin_beginn: new Date("2026-11-20T10:00:00+01:00"), termin_dauer_min: 60, termin_art: "telefon", notiz: null, ersatz_fuer_id: null, anschrift: null };
  const briefSelbst = L.koopPartnerBriefText(d, k, { kanal: "kundenbereich", erteilt_am: new Date("2026-11-10T09:00:00+01:00"), fassung: S.VORSORGE_FASSUNG }, "https://fiaon.com/partner/x");
  const briefTel = L.koopPartnerBriefText(d, k, { kanal: "telefon", erteilt_am: new Date("2026-11-10T09:00:00+01:00"), fassung: KL.KOOP_EINWILLIGUNG_FASSUNG }, "https://fiaon.com/partner/x");
  ok(/im FIAON-Kundenbereich selbst erteilt \(Fassung KOOP-EW-SELBST-2026-12-21\)/.test(briefSelbst.text) && !/am Telefon erteilt/.test(briefSelbst.text) && /selbst gebucht/.test(briefSelbst.text), "Partnerbrief: „im FIAON-Kundenbereich selbst erteilt“");
  ok(/am Telefon erteilt/.test(briefTel.text) && !/selbst erteilt/.test(briefTel.text), "Partnerbrief am Telefon: Wort für Wort wie bisher");
  ok(!/Schulden|Einkommen|SCHUFA|Notiz aus unserem Gespräch/.test(briefSelbst.text), "Partnerbrief der Selbstbuchung: keine Notiz, nichts zu Schulden/Einkommen");
  const kSelbst = L.koopKundeBestaetigungText(d, k, "kundenbereich");
  const kTel = L.koopKundeBestaetigungText(d, k, "telefon");
  ok(/^Sie haben ein kostenloses Gespräch zum Thema „Krankenzusatzversicherung“ gebucht/.test(kSelbst.text) && !/wie besprochen/.test(kSelbst.text) && /Kundenbereich ab/.test(kSelbst.text), "Kundenbestätigung: „Sie haben … gebucht“ und Absage im Kundenbereich");
  ok(/^wie besprochen haben wir für Sie ein kostenloses Gespräch/.test(kTel.text) && kTel.betreff === kSelbst.betreff, "am Telefon: „wie besprochen …“ wie bisher, derselbe Betreff");
  ok(KL.KOOP_INTERESSE.text.includes("selbstständigen Berater") && !KL.KOOP_INTERESSE.text.includes("unabhängig"), "Kundenbereich-Text: „selbstständigen Berater“ statt „unabhängigen“");
  const codes = ["einwilligung", "thema", "art", "termin", "nicht_frei", "sperre", "exklusiv", "termin_offen", "bestaetigen", "partner", "kandidat", "speichern", undefined];
  ok(codes.every((c) => { const t = S.vorsorgeFehlerText(c, ["wohnsitz_de"]); return !!t && !/\bder Kunde\b|Akte|Wunschmenge|Start-Rahmen|Vertriebssperre|Werbesperre/.test(t); }), "jeder Fehler hat einen Kundensatz — nie „der Kunde“, Wunschmenge oder Sperr-Interna");
  const seitenTexte = Object.values(S.VORSORGE_TEXTE).join("\n");
  const seitenWand = vorsorgeMailWand(seitenTexte);
  ok(seitenWand.length === 0 && !/Finanzierung|Chance|bis zu \d/i.test(seitenTexte), "Texte der Seite: Sie-Form, kein „bis zu“, keine Verknüpfung mit Finanzierung", seitenWand);
  ok(S.vorsorgeRollenZeile("", "Herr") === "selbstständiger Berater, Partner von FIAON" && S.vorsorgeRollenZeile("selbstständiger Vermögensberater", "Herr") === "selbstständiger Vermögensberater, Partner von FIAON"
    && S.vorsorgeRollenZeile(null, "Frau") === "selbstständige Beraterin, Partnerin von FIAON", "Rolle unter dem Namen: vom Vertrag (schalter.rolle), sonst die Vorgabe");
  ok(S.vorsorgeRolleGueltig("selbstständiger Vermögensberater") && S.vorsorgeRolleGueltig("") && !S.vorsorgeRolleGueltig("<b>x</b>") && !S.vorsorgeRolleGueltig("x".repeat(61)), "Rolle: nur Buchstaben, höchstens 60 Zeichen");
  ok(S.vorsorgePartnerName(herr) === "Herr Paul Partner", "Name im Nominativ");
  const mig = lies("db/migrations/132_vorsorge_ueberblick.sql");
  ok(/CREATE TABLE IF NOT EXISTS fiaon_vorsorge_ueberblick/.test(mig) && !/DROP|TRUNCATE|REFERENCES/i.test(mig), "Migration 132: neue Tabelle, wiederholbar, ohne DROP und ohne Fremdschlüssel");
  const oeffentlich = [lies("shared/fiaon-vorsorge.ts"), lies("server/lib/fiaon-vorsorge.ts"), lies("server/lib/fiaon-vorsorge-einladung.ts"), lies("server/mail/vorlagen/vorsorge.ts"), lies("client/src/pages/vorsorge.tsx")].join("\n");
  ok(!/FIAON-IA-K[A-Z0-9]{6}|FIAON-[A-Z0-9]{8}-[A-Z0-9]{4}|Person \d{3,}/.test(oeffentlich), "öffentliches Repo: keine Vertrags-, Antrags- oder Personennummern in den neuen Dateien");

  // ═════════════════════════════════════════════════════════════════════════
  console.log("\n7 · Nachbesserung nach dem Gutachten (09.11.)");
  // ═════════════════════════════════════════════════════════════════════════
  // Mangel 1 — ein widerrufener Termin ist kein offener Termin; ein Widerruf wird genau einmal gemeldet (Verhalten: Teil B).
  const kernQ2 = ohneKommentare(lies("server/lib/fiaon-koop-lieferung.ts"));
  const vorsorgeQ = ohneKommentare(lies("server/lib/fiaon-vorsorge.ts"));
  const offenerFn = kernQ2.slice(kernQ2.indexOf("export async function koopOffenerTermin("), kernQ2.indexOf("export async function koopExklusivBelegt("));
  ok(offenerFn.length > 100 && /JOIN fiaon_koop_einwilligungen e ON e\.id = k\.einwilligung_id AND e\.widerrufen_am IS NULL/.test(offenerFn)
    && /k\.status IN \('geplant', 'uebermittelt'\) AND k\.abgesagt_am IS NULL AND k\.termin_beginn > NOW\(\)/.test(offenerFn), "offener Termin = geplant/übermittelt, künftig UND Einwilligung nicht widerrufen (eine Quelle)");
  const standFn = vorsorgeQ.slice(vorsorgeQ.indexOf("async function standLesen("), vorsorgeQ.indexOf("function hinweisFuer("));
  ok(/await koopOffenerTermin\(personId\)/.test(standFn) && /FROM fiaon_koop_kontakte WHERE id = \$\{t\.id\}/.test(standFn), "Seite und Karte lesen den Termin nur aus koopOffenerTermin");
  const kundeLageFn = kernQ2.slice(kernQ2.indexOf("export async function koopKundeLage("), kernQ2.indexOf("function reklamationBis("));
  ok(/await koopOffenerTermin\(personId\)/.test(kundeLageFn) && !/FROM fiaon_koop_kontakte/.test(kundeLageFn), "auch der Altweg der Karte (koopKundeLage) — derselbe offene Termin");
  const widerrufFn = kernQ2.slice(kernQ2.indexOf("export async function koopWiderruf("), kernQ2.indexOf("export async function koopInteresseVermerken("));
  ok(/einwilligung_id = ANY\(\$\{beendet\}::bigint\[\]\)/.test(widerrufFn) && /const offen = beendet\.length \?/.test(widerrufFn), "Widerruf meldet nur Partner, deren Einwilligung mit DIESEM Aufruf endet (nie ein zweites Mal)");
  const absagenFn = vorsorgeQ.slice(vorsorgeQ.indexOf("export async function vorsorgeAbsagen("));
  ok(/if \(await koopOffenerTermin\(personId\)\) \{\s*await koopWiderruf\(/.test(absagenFn), "„Termin nicht mehr gewünscht“ ohne offenen Termin tut nichts (keine zweite Partner-Mail, kein Akte-Eintrag)");
  // Mangel 3 — je Kunde ein offener Termin, auch im Server.
  const anlegenFn = kernQ2.slice(kernQ2.indexOf("export async function koopKontaktAnlegen("), kernQ2.indexOf("async function freitext("));
  const iPerson = anlegenFn.indexOf("pg_advisory_xact_lock(${SPERRE_KLASSE_PERSON}, ${personId})");
  const iPartner = anlegenFn.indexOf("pg_advisory_xact_lock(${SPERRE_KLASSE}, ${Number(z.id)})");
  ok(iPerson > 0 && iPartner > iPerson && /if \(selbst\) \{[\s\S]{0,200}koopOffenerTermin\(personId, tx\)\) return \{ fehler: [^}]*code: "termin_offen" \}/.test(anlegenFn)
    && /const SPERRE_KLASSE_PERSON = SPERRE_KLASSE \+ 2;/.test(kernQ2), "Kern: Selbstbuchung unter der Personen-Sperre (vor der Partner-Sperre) — ein zweiter offener Termin → „termin_offen“");
  const buchenFn = vorsorgeQ.slice(vorsorgeQ.indexOf("export async function vorsorgeBuchen("), vorsorgeQ.indexOf("async function rueckrufAuftraegeSchliessen("));
  ok(/\(await standLesen\(personId, false\)\)\.stand === "termin"[\s\S]{0,220}status: 409, error: vorsorgeFehlerText\("termin_offen"\), lage/.test(buchenFn)
    && buchenFn.indexOf("standLesen(personId, false)") < buchenFn.indexOf("koopKontaktAnlegen("), "vorsorgeBuchen: offener Termin → 409 vor dem Kern, mit der Lage (der Kunde sieht seinen Termin)");
  ok(S.vorsorgeFehlerText("termin_offen") === S.VORSORGE_TEXTE.terminOffen && /verschieben oder absagen/.test(S.VORSORGE_TEXTE.terminOffen), "eigener Kundensatz für „termin_offen“");
  ok(/\{meldung\?\.text \? <p className=\{meldung\.gut/.test(buchung), "die gebuchte Ansicht zeigt auch den Satz einer abgelehnten zweiten Buchung");
  // Mangel 2 — der Rückruf-Auftrag über DEN einen Weg.
  const schliessFn = vorsorgeQ.slice(vorsorgeQ.indexOf("async function rueckrufAuftraegeSchliessen("), vorsorgeQ.indexOf("export async function vorsorgeKeinInteresse("));
  ok(/auftragErledigen\(Number\(t\.id\), \{ art: "auto", von: "System", autorArt: "system", ereignis: "Kunde hat selbst gebucht"/.test(schliessFn) && !/UPDATE fiaon_betreiber_todos/.test(vorsorgeQ)
    && /await rueckrufAuftraegeSchliessen\(personId, meta\.quelle\)/.test(buchenFn), "Rückruf-Auftrag schließt über auftragErledigen (Art „auto“, von „System“, Zeitleiste) — kein rohes UPDATE mehr");
  // Mangel 4 — gemailt wird nur, wenn wirklich gebucht werden kann.
  ok(!S.vorsorgePartnerBuchbar([]) && !S.vorsorgePartnerBuchbar([{ sperre: "Die Wunschmenge dieser Woche ist erreicht (5 von 5).", freieTermine: 12 }])
    && !S.vorsorgePartnerBuchbar([{ sperre: null, freieTermine: 0 }]) && S.vorsorgePartnerBuchbar([{ sperre: "Die Übermittlung ruht.", freieTermine: 0 }, { sperre: null, freieTermine: 3 }]),
  "buchbar = ein Partner ohne Sperre MIT freiem Termin (Wunschmenge, Start-Rahmen, Ruhen, keine Zeiten → nein)");
  const einl = ohneKommentare(lies("server/lib/fiaon-vorsorge-einladung.ts"));
  const sperreFn = einl.slice(einl.indexOf("export async function vorsorgeSperre("), einl.indexOf("export async function vorsorgeTuerSperre("));
  const taktFn = einl.slice(einl.indexOf("export async function vorsorgeTakt("), einl.indexOf("export interface VorsorgeChefStand"));
  const freigebenFn = einl.slice(einl.indexOf("export async function vorsorgeFreigeben("), einl.indexOf("export async function vorsorgeAnhalten("));
  ok(/if \(!\(await partnerBuchbar\(\)\)\) return VORSORGE_KEIN_TERMIN/.test(sperreFn) && /if \(!\(await partnerBuchbar\(opts\.jetzt\)\)\) return leer\(/.test(taktFn)
    && /if \(vorsorgePartnerBuchbar\(staende\)\) return true/.test(einl), "Tür und Takt: nur mit buchbarem Partner (dieselbe reine Regel)");
  ok(/if \(nein === VORSORGE_KEIN_TERMIN\) \{[^}]*break; \}/.test(taktFn) && /v\.grund === VORSORGE_KEIN_TERMIN\) \{[^}]*break; \}/.test(taktFn)
    && taktFn.indexOf("nein === VORSORGE_KEIN_TERMIN") < taktFn.indexOf("heuteNicht.set(f.personId, tag); zaehle(nein)"), "kein freier Termin mitten im Lauf: anhalten — niemand wird für heute übersprungen");
  ok(/partnerAktiv\(\)/.test(freigebenFn) && !/partnerDa/.test(einl), "Freigeben braucht einen aktiven Partner (ohne freien Termin wartet der Takt)");
  ok(/const buchbar = vorsorgePartnerBuchbar\(stand\.partner\)/.test(karte) && /Der Takt wartet/.test(karte), "Karte im Mailwerk: dieselbe Regel, „Der Takt wartet“");
  // Mangel 5 — Prüfversand: Beispielname, nur die gespeicherte Testadresse.
  const a1 = E.vorsorgePruefAdresse("", "test@pruefstand.test");
  const a2 = E.vorsorgePruefAdresse("TEST@Pruefstand.test", "test@pruefstand.test");
  const a3 = E.vorsorgePruefAdresse("fremd@example.com", "test@pruefstand.test");
  const a4 = E.vorsorgePruefAdresse("test@pruefstand.test", "");
  ok(a1.ok && a1.an === "test@pruefstand.test" && a2.ok && !a3.ok && !a4.ok, "Prüfversand nur an die gespeicherte Testadresse — eine fremde oder ungespeicherte wird abgelehnt", { a1, a2, a3, a4 });
  const pn = await E.vorsorgePruefNutzlast("test@pruefstand.test");
  ok(pn.email === "test@pruefstand.test" && pn.vorname === "Max" && pn.nachname === "Mustermann" && pn.test === true && !("person_id" in pn) && String(pn.link).includes("/gespraech/v."),
    "Prüfversand mit dem Beispielnamen Max Mustermann — nie ein Kunde, kein Kundenlink", pn);
  const pruefFn = einl.slice(einl.indexOf("export async function vorsorgePruefversand("), einl.indexOf("export async function vorsorgeFreigeben("));
  ok(/vorsorgePruefAdresse\(anRoh,/.test(pruefFn) && /vorsorgePruefNutzlast\(an\)/.test(pruefFn) && !/vorschauMensch/.test(pruefFn)
    && /vorsorgePruefversand\(req\.body\?\.an, req\.body\?\.kreis\)/.test(mailwerk), "vorsorgePruefversand nutzt genau diese beiden (kein Kunde im Kreis; der Kreis wählt nur den Text)");
  // Mangel 6 — Rundgang
  const rg = lies("client/src/pages/agent/rundgaenge.ts");
  const rgAb = rg.indexOf("export const RUNDGANG_GLOBAL_AUFTRAEGE");
  const rgGlobal = rg.slice(rgAb, rg.indexOf("export const", rgAb + 10));
  ok(rgAb > 0 && /Bezeichnung auf der Terminseite/.test(rgGlobal), "Rundgang Geschäftspartner: das Feld „Bezeichnung auf der Terminseite“");
  // Mangel 7 — Freigeben nur Inhaber
  ok(/router\.post\("\/chef\/mailwerk\/vorsorge\/freigeben", requireChef\("inhaber"\)/.test(mailwerk) && /router\.post\("\/chef\/mailwerk\/vorsorge\/anhalten", requireChef\("geschaeftsfuehrung"\)/.test(mailwerk)
    && /darfFreigeben: req\.chef\?\.stufe === "inhaber"/.test(mailwerk), "Freigeben nur Inhaber, Anhalten auch die Geschäftsführung; die Karte erfährt es (darfFreigeben)");
  ok(/const darf = stand\.darfFreigeben === true/.test(karte) && /Freigeben kann nur Justin/.test(karte), "Karte: die Geschäftsführung sieht den Grund statt eines 403");
  // Die Handlungen im Kundenbereich sind gedrosselt (eine Absage schickt dem Partner eine Mail).
  ok(/vorsorgeKundeDrossel = fensterDrossel\(20, 10 \* 60_000\)/.test(koopRoute) && /if \(vorsorgeKundeDrossel\(`p\$\{p\.personId\}`\)\) return res\.status\(429\)/.test(koopRoute), "Kundenbereich: 20 Handlungen je Person in 10 Minuten");

  ok(brevo.length === 1 && brevo[0].an === "pruef@pruefstand.test", `Mails abgefangen: ${brevo.length} (nur der Prüfversand an die Prüfadresse, keine ging raus)`);
  if (!TEIL_B) {
    console.log(`\n${schlecht ? "✗" : "✓"} ${gut}/${gut + schlecht} Prüfungen bestanden (Teil A, rein — Teil B nur gegen den lokalen Prüfstand)`);
    process.exit(schlecht ? 1 : 0);
  }
  await teilB(V, E, L, S);
  console.log(`\n${schlecht ? "✗" : "✓"} ${gut}/${gut + schlecht} Prüfungen bestanden (Teil A und B)`);
  process.exit(schlecht ? 1 : 0);
}

// ═══════════════════════════════════════════════════════════════════════════
// TEIL B — gegen den lokalen Prüfstand (Gutachten 09.11., Mangel 8): der Weg mit Datenbank, mit erfundenen Menschen
// ═══════════════════════════════════════════════════════════════════════════
async function teilB(
  V: typeof import("../server/lib/fiaon-vorsorge"), E: typeof import("../server/lib/fiaon-vorsorge-einladung"),
  L: typeof import("../server/lib/fiaon-koop-lieferung"), S: typeof import("../shared/fiaon-vorsorge"),
): Promise<void> {
  console.log("\nTeil B — gegen den lokalen Prüfstand");
  const { sqlPool } = await import("../server/lib/db-pool");
  const A = await import("../server/lib/fiaon-global-angebot");
  const K = await import("../server/lib/fiaon-global-angebot-koop");
  const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
  await A.ensureAngebotTabellen();
  await L.ensureKoopTabellen();
  await V.ensureVorsorgeTabellen();
  // Merkmale je Lauf einmalig (AGENTS.md): Zeitstempel in Name, Adresse und Nummer.
  const stempel = Date.now().toString(36);
  const ids: number[] = [];
  let angebotId = 0;
  const schalterKeys = [S.VORSORGE_SCHALTER.an, S.VORSORGE_SCHALTER.kreis, S.VORSORGE_SCHALTER.freigabe];
  const altSchalter = (await sqlPool`SELECT key, value FROM fiaon_settings WHERE key = ANY(${schalterKeys})`) as any[];
  const setzeAn = (wert: "0" | "1") => sqlPool`
    INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${S.VORSORGE_SCHALTER.an}, ${wert}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = ${wert}, updated_at = NOW()`;
  const adresse = (vor: string) => `${vor.toLowerCase()}.${stempel}@pruefstand.test`;
  const partnerMail = adresse("paul");
  const partnerMails = () => brevo.filter((m) => m.an === partnerMail);
  try {
    console.log("\n  Menschen, Paket, Vertrag");
    const person = async (vor: string, nach: string) => {
      const [p] = (await sqlPool`
        INSERT INTO fiaon_persons (person_ref, first_name, last_name, primary_email, primary_phone, country, birthdate, is_blocked, werbung_gesperrt_am, created_at, updated_at)
        VALUES (${`PRUEF-${stempel}-${vor}`.toUpperCase()}, ${vor}, ${nach}, ${adresse(vor)}, ${"+49176" + String(Date.now()).slice(-7) + String(ids.length)},
                'DE', '1985-04-02', FALSE, NULL, NOW(), NOW())
        RETURNING id`) as any[];
      ids.push(Number(p.id));
      return Number(p.id);
    };
    const paket = async (personId: number, vor: string) => {
      await sqlPool`
        INSERT INTO fiaon_applications (ref, type, status, current_step, pack_key, payment_status, person_id, first_name, last_name, email, country,
                                        created_at, updated_at, paid_at, payment_reference)
        VALUES (${`FIAON-PRUEFV-${stempel}-${personId}`.toUpperCase()}, 'private', 'submitted', 8, 'pro', 'paid', ${personId}, ${vor}, 'Prüfstand', ${adresse(vor)}, 'DE',
                NOW() - INTERVAL '30 days', NOW() - INTERVAL '30 days', NOW() - INTERVAL '29 days', ${`PV${stempel}${personId}`.toUpperCase()})`;
    };
    const partnerId = await person("Paul", "Partner");
    const kunde = await person("Klara", "Kundin");
    const kunde2 = await person("Karl", "Zweiter");
    await paket(kunde, "Klara");
    await paket(kunde2, "Karl");
    const anlage = await K.koopAnlegen({
      personId: partnerId,
      partner: { anrede: "Herr", vorname: "Paul", nachname: "Partner", firma: "", strasse: "Teststraße 1", plz: "10115", ort: "Berlin", land: "DE", email: partnerMail, telefon: "+49 30 1234567" },
      parameter: { startDeckel: 5 },
    }, "Prüfstand Vorsorge");
    ok(anlage.ok, `Vorsorge-Vertrag angelegt${anlage.ok ? "" : ` — ${anlage.error}`}`);
    if (!anlage.ok) return;
    angebotId = anlage.id;
    // Angenommen (2 Kontakte je Woche) — die Annahme selbst prüft pruef-koop-lieferung; hier zählt der angenommene Vertrag.
    await sqlPool`UPDATE fiaon_global_angebote SET status = 'angenommen', angenommen_am = NOW(), schalter = ${sqlPool.json({ wunschWoche: 2, unternehmer: true, gelesen: true } as any)}, updated_at = NOW() WHERE id = ${angebotId}`;
    const z0 = await A.angebotLesen({ id: angebotId });
    const zs = z0 ? await L.koopZeitenSetzen(z0, { tage: [1, 2, 3, 4, 5], von: "09:00", bis: "17:00", dauerMin: 60, arten: ["telefon", "video"] }, "Prüfstand") : null;
    ok(!!zs?.ok && K.koopDatenAus(z0!).parameter.bereich === "vorsorge", "Partner im Bereich Vorsorge mit freigegebenen Zeiten");

    console.log("\n  Buchen über den persönlichen Link");
    const meta = { quelle: "link" as const, ip: "84.1.2.3", userAgent: "Prüfstand (Mozilla/5.0)" };
    await L.koopInteresseVermerken(kunde, { ja: true, kanal: "kundenbereich", von: "Klara Kundin (Kundenbereich)", ip: "84.1.2.3", userAgent: "Prüfstand" });
    const [auftragVorher] = (await sqlPool`SELECT status FROM fiaon_betreiber_todos WHERE schluessel LIKE ${`koop:interesse:${kunde}:%`} ORDER BY id DESC LIMIT 1`) as any[];
    ok(auftragVorher && auftragVorher.status !== "erledigt", "vorher: Rückruf-Auftrag „Kunde wünscht ein Gespräch“ offen");
    await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES ('gespraech_kunden_an', '1', NOW()) ON CONFLICT (key) DO UPDATE SET value = '1'`;
    const l0 = await V.vorsorgeLage(kunde, { kontext: "seite" });
    const p = l0.partner.find((x) => x.angebotId === angebotId);
    ok(l0.zeigen && l0.buchbar && !!p && p.termine.length > 3 && l0.stand === "gewuenscht", `Seite zeigt den Partner mit ${p?.termine.length ?? 0} freien Terminen`, { stand: l0.stand, hinweis: l0.hinweis });
    const art = p?.arten[0]?.key ?? "telefon";
    const r1 = await V.vorsorgeBuchen(kunde, { angebotId, themen: [p?.themen[0].key], termin: p?.termine[0]?.iso, art, einwilligung: true, bestaetigt: [] }, meta);
    await warte(1500); // die Bestätigung an die Kundin läuft nebenher
    ok(r1.ok && r1.lage.stand === "termin", "gebucht — die Seite zeigt den Termin", r1.ok ? "" : r1.error);
    ok(partnerMails().length === 1 && /^Neuer Termin:/.test(partnerMails()[0]?.betreff ?? ""), "der Partner bekommt genau eine Mail (neuer Termin)", partnerMails().map((m) => m.betreff));
    ok(brevo.some((m) => m.an === adresse("klara") && /^Ihr Termin steht/.test(m.betreff)), "die Kundin bekommt ihre Bestätigung");
    const [auftrag] = (await sqlPool`
      SELECT id, status, erledigt_art, erledigt_von, erledigt_ereignis FROM fiaon_betreiber_todos WHERE schluessel LIKE ${`koop:interesse:${kunde}:%`} ORDER BY id DESC LIMIT 1`) as any[];
    ok(auftrag?.status === "erledigt" && auftrag.erledigt_art === "auto" && auftrag.erledigt_von === "System" && auftrag.erledigt_ereignis === "Kunde hat selbst gebucht",
      "Rückruf-Auftrag geschlossen: Art „auto“, von „System“ (nicht als Menschenarbeit gezählt)", auftrag);
    const [beitrag] = (await sqlPool`SELECT text FROM fiaon_betreiber_todo_beitraege WHERE todo_id = ${Number(auftrag?.id ?? 0)} ORDER BY id DESC LIMIT 1`) as any[];
    ok(/selbst gebucht/.test(String(beitrag?.text ?? "")), "… mit Eintrag in der Zeitleiste", beitrag);

    console.log("\n  Kein zweiter offener Termin");
    const r2 = await V.vorsorgeBuchen(kunde, { angebotId, themen: [p?.themen[1].key], termin: p?.termine[1]?.iso, art, einwilligung: true, bestaetigt: [] }, meta);
    ok(!r2.ok && r2.status === 409 && r2.error === S.VORSORGE_TEXTE.terminOffen && r2.lage?.stand === "termin", "zweite Buchung (zweiter Tab, Link): 409 mit Kundensatz und der Lage", r2);
    const k2 = await L.koopKontaktAnlegen(kunde, {
      angebotId, thema: "", themen: [String(p?.themen[1].key ?? "")], termin: String(p?.termine[1]?.iso ?? ""), art, einwilligung: true, kanal: "kundenbereich", quelle: "link", ip: "84.1.2.3", userAgent: "Prüfstand",
    }, { name: "Prüfstand", agentId: null });
    ok(!k2.ok && k2.status === 409 && k2.code === "termin_offen", "auch der Kern lehnt ab (Personen-Sperre, „termin_offen“)", k2);
    ok(partnerMails().length === 1, "… und der Partner bekommt keine zweite Mail");

    console.log("\n  Absagen");
    const l2 = await V.vorsorgeAbsagen(kunde, "Klara Kundin", meta);
    ok(l2.stand !== "termin" && l2.termin === null, `nach „Termin nicht mehr gewünscht“: kein „Ihr Termin ist gebucht“ mehr (Stand ${l2.stand})`);
    ok(partnerMails().length === 2 && /^Abgesagt:/.test(partnerMails()[1]?.betreff ?? ""), "der Partner erfährt den Widerruf — genau eine Mail", partnerMails().map((m) => m.betreff));
    ok(l2.buchbar, "eine neue Buchung ist sofort möglich (nicht erst nach dem alten Termin)", { hinweis: l2.hinweis });
    const l3 = await V.vorsorgeAbsagen(kunde, "Klara Kundin", meta);
    ok(l3.stand !== "termin" && partnerMails().length === 2, "zweiter Klick: nichts — keine zweite Widerruf-Mail");
    const w2 = await L.koopWiderruf(kunde, { name: "Prüfstand", kanal: "telefon" });
    ok(w2.partnerInformiert === 0 && partnerMails().length === 2, "auch ein Widerruf in der Akte meldet ihn nicht noch einmal", w2);
    ok((await L.koopKundeLage(kunde)).stand !== "termin", "Altweg der Karte (koopKundeLage): kein Termin mehr");

    console.log("\n  Neu buchen, dann „Kein Gespräch gewünscht“");
    const p2 = l2.partner.find((x) => x.angebotId === angebotId);
    const r3 = await V.vorsorgeBuchen(kunde, { angebotId, themen: [p?.themen[1].key], termin: p2?.termine[0]?.iso, art, einwilligung: true, bestaetigt: [] }, meta);
    await warte(1500);
    ok(r3.ok && r3.lage.stand === "termin" && partnerMails().length === 3, "neu gebucht (anderes Thema) — der abgesagte Termin hält nichts mehr auf", r3.ok ? "" : r3.error);
    const lk = await V.vorsorgeKeinInteresse(kunde, "Klara Kundin", meta);
    ok(lk.stand === "abgelehnt" && partnerMails().length === 4 && /^Abgesagt:/.test(partnerMails()[3]?.betreff ?? ""),
      "„Kein Gespräch gewünscht“ mit Termin: abgesagt (eine Widerruf-Mail — nur für den neuen Termin), danach „abgelehnt“", partnerMails().map((m) => m.betreff));
    const lk2 = await V.vorsorgeKeinInteresse(kunde, "Klara Kundin", meta);
    ok(lk2.stand === "abgelehnt" && partnerMails().length === 4, "… ein zweites Mal: keine weitere Mail");

    console.log("\n  Takt und Tür ohne Freigabe");
    await setzeAn("0");
    const vorTakt = brevo.length;
    const t0 = await E.vorsorgeTakt({ nurPersonen: [kunde2] });
    ok(t0.mails === 0 && /nicht freigegeben/.test(String(t0.grund)) && brevo.length === vorTakt, "Takt ohne Freigabe: nichts", t0);
    const { sendMakeWebhookMitGrund } = await import("../server/make-webhook");
    const tuer0 = await sendMakeWebhookMitGrund("vorsorge_ueberblick", {
      email: adresse("karl"), person_id: kunde2, vorname: "Karl", nachname: "Zweiter", link: "https://fiaon.com/vorsorge/pruef", abmelde_url: "https://fiaon.com/api/fiaon/abmelden/pruef",
    });
    ok(!tuer0.ok && /nicht freigegeben/.test(String(tuer0.grund)) && brevo.length === vorTakt, "Tür (test: false) ohne Freigabe: geschlossen, keine Mail", tuer0);
    await setzeAn("1");
    const s1 = await E.vorsorgeTuerSperre(kunde2);
    ok(!/nicht freigegeben/.test(String(s1)), `mit Freigabe prüft die Tür den Menschen (${s1 ?? "darf"})`);

    console.log("\n  E-655: Einladung an einen Lead ohne Paket — vom Takt bis zum Termin");
    await sqlPool`UPDATE fiaon_global_angebote SET schalter = COALESCE(schalter, '{}'::jsonb) || '{"wunschWoche": 40}'::jsonb WHERE id = ${angebotId}`;
    const setzeKreis = (k: string) => sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${S.VORSORGE_SCHALTER.kreis}, ${k}, NOW()) ON CONFLICT (key) DO UPDATE SET value = ${k}, updated_at = NOW()`;
    const lead = async (vor: string, aend: { land?: string | null; telefon?: string } = {}) => {
      const id = await person(vor, "Lead");
      await sqlPool`UPDATE fiaon_persons SET country = ${aend.land ?? null}, birthdate = NULL, primary_phone = COALESCE(${aend.telefon ?? null}, primary_phone) WHERE id = ${id}`;
      await sqlPool`INSERT INTO fiaon_leads (vorname, nachname, email, telefon, quelle, status, person_id, erstellt_am, updated_at) SELECT ${vor}, 'Lead', primary_email, primary_phone, 'facebook_lead_ads', 'neu', id, NOW(), NOW() FROM fiaon_persons WHERE id = ${id}`;
      return id;
    };
    const lea = await lead("Lea"); const nele = await lead("Nele"); const vroni = await lead("Vroni", { telefon: "+436641234567" }); const ute = await lead("Ute", { telefon: "030998877" });
    await sqlPool`UPDATE fiaon_persons SET werbung_gesperrt_am = NOW() WHERE id = ${nele}`;
    const vorher = await V.vorsorgeLage(lea, { kontext: "seite" });
    ok(!vorher.zeigen && !vorher.buchbar, "ohne Einladung bleibt die Seite für einen Lead zu", { stand: vorher.stand });
    const mittag = new Date(); mittag.setUTCHours(11, 0, 0, 0);
    await setzeKreis("alle");
    const zaehl = () => brevo.filter((m) => [adresse("lea"), adresse("nele"), adresse("vroni"), adresse("ute")].includes(m.an)).length;
    ok((await E.vorsorgeTakt({ nurPersonen: [lea], jetzt: mittag })).mails === 0 && zaehl() === 0, "im alten Kreis „alle“ bekommt ein Lead nichts");
    await setzeKreis("privat");
    const falsch = await sendMakeWebhookMitGrund("vorsorge_ueberblick", { email: adresse("nele"), person_id: nele, vorname: "Nele", nachname: "Lead", link: "https://fiaon.com/x", abmelde_url: "https://fiaon.com/y" });
    ok(!falsch.ok && /andere Mail freigegeben/.test(String(falsch.grund)), "Tür: der Text eines anderen Kreises geht nicht raus", falsch);
    const t1 = await E.vorsorgeTakt({ nurPersonen: [lea, nele, vroni, ute], jetzt: mittag });
    const post = brevo.filter((m) => m.an === adresse("lea"));
    ok(t1.mails === 1 && zaehl() === 1 && /^Bonität stärken/.test(post[0]?.betreff ?? "") && /Guten Tag Lea Lead/.test(post[0]?.text ?? "") && !!post[0]?.headers?.["List-Unsubscribe"], "genau eine Mail: an den Lead aus Deutschland — nicht bei Werbesperre, österreichischer Nummer oder unbekanntem Land", t1);
    const leaMail = brevo.filter((m) => m.an === adresse("lea")).slice(-1)[0];
    ok(!!leaMail && leaMail.html.includes("festen Betrag je Termin") && !leaMail.html.includes("{{"), "der Partner zahlt je Termin → die Mail sagt es");
    await sqlPool`UPDATE fiaon_global_angebote SET schalter = COALESCE(schalter, '{}'::jsonb) || '{"berechnungAusgesetzt": true}'::jsonb WHERE id = ${angebotId}`;
    ok((await E.vorsorgeEntgeltSatz()) === E.VORSORGE_ENTGELT.ohne, "ist die Berechnung ausgesetzt, sagt der Satz „keine Provision“");
    await sqlPool`UPDATE fiaon_global_angebote SET schalter = schalter - 'berechnungAusgesetzt' WHERE id = ${angebotId}`;
    const t2 = await E.vorsorgeTakt({ nurPersonen: [lea, nele, vroni, ute], jetzt: mittag });
    ok(t2.mails === 0 && zaehl() === 1, "zweiter Lauf: keine zweite Mail", t2);
    const ll = await V.vorsorgeLage(lea, { kontext: "seite" }); const lp = ll.partner.find((x) => x.angebotId === angebotId);
    ok(ll.zeigen && ll.buchbar && !!lp && lp.termine.length > 3 && ll.bestaetigen.includes("wohnsitz_de") && ll.bestaetigen.includes("volljaehrig"), "nach der Einladung ist die Seite offen; Wohnsitz und Alter bestätigt der Mensch selbst", { hinweis: ll.hinweis, b: ll.bestaetigen });
    ok(!(await V.vorsorgeLage(lea, { kontext: "karte" })).zeigen, "die Karte im Kundenbereich bleibt den zahlenden Kunden");
    const frei = lp?.termine[lp.termine.length - 1]?.iso;
    const ohneJa = await V.vorsorgeBuchen(lea, { angebotId, themen: ["sparen"], termin: frei, art, einwilligung: true, bestaetigt: [] }, meta);
    ok(!ohneJa.ok, "ohne die Bestätigung von Wohnsitz und Alter keine Buchung", ohneJa.ok ? "gebucht" : ohneJa.error);
    const pmVor = partnerMails().length;
    const lb = await V.vorsorgeBuchen(lea, { angebotId, themen: ["sparen"], termin: frei, art, einwilligung: true, bestaetigt: ["wohnsitz_de", "volljaehrig"] }, meta);
    await warte(1500);
    ok(lb.ok && lb.lage.stand === "termin" && partnerMails().length === pmVor + 1 && brevo.some((m) => m.an === adresse("lea") && /^Ihr Termin steht/.test(m.betreff)), "der Lead bucht, Partner und Lead bekommen ihre Mail", lb.ok ? partnerMails().map((m) => m.betreff) : lb.error);
    const nb = await V.vorsorgeBuchen(nele, { angebotId, themen: ["sparen"], termin: lp?.termine[2]?.iso, art, einwilligung: true, bestaetigt: ["wohnsitz_de", "volljaehrig"] }, meta);
    ok(!nb.ok && nb.status === 409, "wer keine Einladung bekam, bucht auch nicht über einen erratenen Weg");
    const cs = await E.vorsorgeChefStand();
    ok(cs.takt.privat.deckel === 1500 && cs.takt.alle.deckel === 60 && cs.trichter.versandt >= 1 && cs.trichter.gebucht >= 1 && cs.heute.deckel === 1500 && cs.heute.versandt >= 1, "Chefbüro: Zahlen des großen Kreises, versandt und gebucht", { k: cs.kreise.privat, t: cs.trichter });
    // Bremse: drei Spam-Meldungen halten an
    const sp = (await sqlPool`INSERT INTO fiaon_mail_log (event, empfaenger, status, art, zustellung, created_at) SELECT 'vorsorge_bonitaet', ${`spam.${stempel}.`} || g || '@pruefstand.test', 'versandt', 'echt', 'spam', NOW() FROM generate_series(1, 3) g RETURNING id`) as any[];
    const t3 = await E.vorsorgeTakt({ nurPersonen: [lea], jetzt: mittag });
    const nachB = await E.vorsorgeEinstellungen();
    ok(t3.mails === 0 && /Spam/.test(String(t3.grund)) && nachB.an === false, "drei Spam-Meldungen: der Versand schaltet sich selbst aus", { t3, an: nachB.an });
    await sqlPool`DELETE FROM fiaon_mail_log WHERE id = ANY(${sp.map((x) => Number(x.id))})`;
    // Zweiter Nachtrag 28.12.: Die Bremse hört auf Brevo selbst, auch wenn das eigene Protokoll noch nichts weiß.
    await setzeAn("1");
    bericht = { vorsorge_bonitaet: { requests: 506, hardBounces: 3, softBounces: 11, spamReports: 0 } };
    const z14 = await E.vorsorgeZustellung();
    ok(z14.versandt >= 506 && z14.ruecklaeufer === 14 && z14.spam === 0 && S.vorsorgeBremse(z14) === null, "Brevo meldet 14 von 506 zurück: der Versand läuft weiter", z14);
    bericht = { vorsorge_bonitaet: { requests: 600, hardBounces: 11, softBounces: 25, spamReports: 0 } };
    const t4 = await E.vorsorgeTakt({ nurPersonen: [lea], jetzt: mittag });
    ok(t4.mails === 0 && /36 von \d+ Mails kamen zurück/.test(String(t4.grund)) && (await E.vorsorgeEinstellungen()).an === false, "Brevo meldet über 5 % Rückläufer: der Versand schaltet sich aus, ohne auf den Abgleich zu warten", t4);
    bericht = null;
    const gestoert = await E.vorsorgeZustellung();
    ok(gestoert.ruecklaeufer === 0 && gestoert.versandt >= 1 && (await (await import("../server/lib/fiaon-brevo")).zustellBericht("vorsorge_bonitaet", 7)) === null, "ist Brevo gestört, gilt das eigene Protokoll", gestoert);
    bericht = {};
  } catch (e) {
    ok(false, "Teil B brach ab", String((e as Error)?.stack ?? e).slice(0, 600));
  } finally {
    // Schalter zurück, nur eigene Zeilen weg.
    try {
      await sqlPool`DELETE FROM fiaon_settings WHERE key = ANY(${[...schalterKeys, 'gespraech_kunden_an']})`;
      for (const z of altSchalter) {
        await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${String(z.key)}, ${z.value}, NOW())
                      ON CONFLICT (key) DO UPDATE SET value = ${z.value}, updated_at = NOW()`;
      }
      if (ids.length) {
        await warte(1000);
        await sqlPool`DELETE FROM fiaon_koop_kontakte WHERE person_id = ANY(${ids}::int[])`;
        await sqlPool`DELETE FROM fiaon_koop_einwilligungen WHERE person_id = ANY(${ids}::int[])`;
        if (angebotId) {
          await sqlPool`DELETE FROM fiaon_koop_kontakte WHERE angebot_id = ${angebotId}`;
          await sqlPool`DELETE FROM fiaon_koop_rechnungen WHERE angebot_id = ${angebotId}`;
          await sqlPool`DELETE FROM fiaon_global_angebote WHERE id = ${angebotId}`;
        }
        await sqlPool`DELETE FROM fiaon_vorsorge_ueberblick WHERE person_id = ANY(${ids}::int[])`;
        await sqlPool`DELETE FROM fiaon_betreiber_todos WHERE person_id = ANY(${ids}::int[])`;
        await sqlPool`DELETE FROM fiaon_contact_log WHERE person_id = ANY(${ids}::int[])`;
        await sqlPool`DELETE FROM fiaon_mail_log WHERE person_id = ANY(${ids}::int[]) OR empfaenger LIKE ${`%.${stempel}@pruefstand.test`}`;
        await sqlPool`DELETE FROM fiaon_applications WHERE person_id = ANY(${ids}::int[])`;
        await sqlPool`DELETE FROM fiaon_leads WHERE person_id = ANY(${ids}::int[])`;
        await sqlPool`DELETE FROM fiaon_persons WHERE id = ANY(${ids}::int[])`;
      }
      console.log("  (aufgeräumt: nur die Zeilen dieses Laufs, Schalter wie vorher)");
    } catch (e) {
      ok(false, "Aufräumen im Prüfstand", String((e as Error)?.message ?? e).slice(0, 300));
    }
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
