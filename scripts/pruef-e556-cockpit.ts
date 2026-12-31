// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-556 TEIL A2 (08.12.2026): DAS FIRMEN-COCKPIT OHNE PAKETE
//
// Rein — ohne Datenbank, ohne Netz, ohne Schlüssel. Geprüft werden client/src/pages/agent/firmen.tsx und
// server/routes/fiaon-firmen.ts (Quelltext), die Route /abschluss (echter Aufruf, sie fasst die Datenbank nicht an) und die
// Info-Mail so, wie die Route sie zusammensetzt (erfundene Firmen und Menschen, *.example — das Repo ist öffentlich).
//   A  Kein Paket-Formular mehr: „Abschluss am Telefon“, Paket-Auswahl, Bestellung, Auftragslink je Paket
//   B  Die neuen Knöpfe: „Angebot gemeinsam öffnen“ (Klappe mit GLOBAL_ANGEBOT_OEFFNEN), „Honorarrechner-Link kopieren“
//   C  KI-Vorbereitung: „Passender Weg:“ aus vorbereitung.weg, nie paket — der Zwischenspeicher aus der Paket-Zeit wird neu gerechnet
//   D  POST /agent/firmen/:id/abschluss: 410 mit dem Satz aus dem Bauplan, kein Antrag, keine Bestellung, keine Datenbank
//   E  Info-Mail-Route: land = infoMailLand(…), gespraechMit = infoMailGespraechMit(await lp.gespraechsLageLesen()), Rest wie vorher
//   F  Texte: „wer das Erstgespräch führt“ statt „Justin liest“, früherer Paketwunsch, kein Paket-/Einmalpreis-Wort
//   G  Was andere Prüfstände lesen, steht wörtlich da (pruef-pakete, pruef-lead-takt, pruef-mara-business, pruef-lead-mails …)
//   H  Die Info-Mail, wie die Route sie baut: Land aus Vorwahl/Mail-Endung, Gesprächsperson, Wände
//   I  Dieselben Knopf-Namen wie im Leitfaden (Teil A1) und im Rundgang (Teil B) — was sie nennen, zeigt die Seite
//   J  E-556 Runde 2 (N1a, 08.12.2026 abends): Info-Mail-Route (Land der Anfrage zuerst T7, 502 ohne Terminlink T12, Fassung K6,
//      Weg zum Angebot nach „macht den Antrag“ K20), KI-Vorbereitung (Land und Lead/Kaltakquise T4/K21/K5), WhatsApp ehrlich (K4),
//      Meldung nach „Termin bei Justin eintragen“ gegen globalTerminBuchen, Raum Global ohne „Auftragslink“ (K13/T13),
//      TERMIN_OHNE_KALENDER ohne „Justin die Anruf-Karte“, Honorarrechner ohne den Vertragsmotor (T10)
//   K  E-556 Runde 3 (Teil A, 09.12.2026): keine Kaltakquise-Mail nach Österreich (K2-1: Route 409, Knopf aus), die Fassung klein
//      unter dem Knopf „Info-Mail senden“ (K2-16), der Weg zum Angebot nur mit Kapital (K2-8), das Land einer Anfrage wie die
//      Lead-Lage (anfrageLand/gespraechLand für Cockpit und Termin-Mails), ein anderes Land ohne Konto und Karte (K2-5)
//
// Aufruf (wie alle Prüfstände, höchstens zwei gleichzeitig):
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-e556-cockpit.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Nie eine echte Datenbank, nie das Netz: Der Router wird nur geladen, die Route /abschluss fasst keine Tabelle an.
process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
for (const k of ["BREVO_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "AIRWALLEX_API_KEY"]) delete process.env[k];
globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

let gut = 0;
const rot: string[] = [];
const ok = (bed: unknown, text: string, fund?: unknown) => {
  if (bed) { gut++; console.log(`  ok    ${text}`); return; }
  rot.push(text);
  console.log(`  ROT   ${text}${fund !== undefined ? `  →  ${JSON.stringify(fund).slice(0, 500)}` : ""}`);
};
const gleich = (ist: unknown, soll: unknown, text: string) => ok(JSON.stringify(ist) === JSON.stringify(soll), text, { ist, soll });
const titel = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 100 - t.length))}`);
const lies = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
/** Quelltext ohne Kommentare: Blöcke (auch JSX {/* … *\/}) und ganze //-Zeilen. Zeichenketten mit „https://“ bleiben. */
const ohneKommentare = (q: string) => q.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
/** Ein Routen-Block: vom router-Aufruf bis zur ersten Zeile „});“. */
const block = (q: string, kopf: string) => q.split(kopf)[1]?.split("\n});\n")[0] ?? "";

const seiteRoh = lies("client/src/pages/agent/firmen.tsx");
const seite = ohneKommentare(seiteRoh);
const routeRoh = lies("server/routes/fiaon-firmen.ts");
const route = ohneKommentare(routeRoh);
const V = await import("../shared/fiaon-global-vertrieb");
const { wandPruefen } = await import("../shared/fiaon-wortverbote");
const { radarBankVorbehalt } = await import("../shared/fiaon-radar");
const { satz, weitererSatz } = await import("../shared/fiaon-global-saetze");

// ═══════════════════════════════════════════════════════════════════════════
titel("A  Kein Paket-Formular mehr im Cockpit (vorher „Abschluss am Telefon“)");
for (const [stueck, was] of [
  ["Abschluss am Telefon", "der Knopf „Abschluss am Telefon“"],
  ["abschliessen", "die Funktion abschliessen"],
  ["/abschluss", "der Aufruf der Route /abschluss"],
  ["verkaufbarePakete", "die Paket-Auswahl aus dem Katalog"],
  ["GLOBAL_PAKETE_WAHL", "GLOBAL_PAKETE_WAHL"],
  ["ERSTES_PAKET", "ERSTES_PAKET"],
  ["globalStartUrl", "der Auftragslink je Paket (globalStartUrl)"],
  ["Auftragslink", "das Wort „Auftragslink“"],
  ["abErgebnis", "das Ergebnis der Bestellung (abErgebnis)"],
  ["<select", "ein Auswahlfeld (Paket)"],
  ["Antrag jetzt anlegen", "„Antrag jetzt anlegen“"],
  ["Zahlungslink", "der Zahlungslink einer Bestellung"],
  ["fk-abschluss", "die Abschluss-Box"],
] as const) ok(!seite.includes(stueck), `Cockpit: ${was} ist weg`);
for (const wort of [/einmalig/i, /Einmalpreis/i, /Festpreis/i, /Team vor Ort/i, /Global (Struktur|Banking|Kapital|VIP)/, /€\/Monat/, /erste Rate/]) {
  ok(!wort.test(seite), `Cockpit-Code ohne ${wort}`);
}
ok(!/business_(starter|pro|ultra|enterprise)|\/business-antrag/.test(seite), "Cockpit-Code ohne business_*-Schlüssel und ohne /business-antrag");
{
  const css = lies("client/src/styles/office-firmen.css");
  ok(!/\.fk-abschluss|\.fk-ab-felder|\.fk-vb-paket/.test(css) && /\.fk-angebot \{/.test(css) && /\.fk-vb-weg\b/.test(css), "Stil: Abschluss-Box und Paket-Zeile raus, Angebot-Klappe und Weg-Zeile drin");
}

// ═══════════════════════════════════════════════════════════════════════════
titel("B  Die neuen Knöpfe (Bauplan Teil 2): „Angebot gemeinsam öffnen“ und „Honorarrechner-Link kopieren“");
ok(/import \{[^}]*\bGLOBAL_ANGEBOT_OEFFNEN\b[^}]*\bhonorarrechnerUrl\b[^}]*\} from "@shared\/fiaon-global-vertrieb"/.test(seite), "Import aus shared/fiaon-global-vertrieb.ts (GLOBAL_ANGEBOT_OEFFNEN, honorarrechnerUrl)");
ok(/\{angebotAuf \? "[^"]+" : "Angebot gemeinsam öffnen"\}/.test(seite) && /onClick=\{\(\) => setAngebotAuf\(!angebotAuf\)\}/.test(seite), "Knopf „Angebot gemeinsam öffnen“ klappt die Box auf und zu");
const box = seite.split("{angebotAuf && (")[1]?.split("\n              )}\n")[0] ?? "";
ok(box.length > 200, "die Box „Angebot gemeinsam öffnen“ ist da", box.slice(0, 120));
ok(/GLOBAL_ANGEBOT_OEFFNEN\.map\(\(s, i\) => <p key=\{i\} style=\{s\.kunde \? undefined : ANWEISUNG_STIL\}>\{s\.text\}<\/p>\)/.test(box), "… mit den Sätzen aus GLOBAL_ANGEBOT_OEFFNEN: Kundensätze normal, Anweisungen kursiv");
ok(/const ANWEISUNG_STIL = \{ fontStyle: "italic", opacity: \.82 \} as const;/.test(seite) && /satz\.kunde \? undefined : ANWEISUNG_STIL/.test(seite), "… kursiv genau wie in der Leitfaden-Klappe (ein Stil für beide)");
ok(/>Honorarrechner-Link kopieren<\/button>/.test(box), "… und mit dem Knopf „Honorarrechner-Link kopieren“");
const aktionen = seite.split('<div className="fk-aktionen">')[1]?.split("</div>")[0] ?? "";
ok(/"Info-Mail senden"/.test(aktionen) && /"Angebot gemeinsam öffnen"/.test(aktionen) && />Honorarrechner-Link kopieren<\/button>/.test(aktionen), "Aktionsleiste: „Info-Mail senden“, „Angebot gemeinsam öffnen“, „Honorarrechner-Link kopieren“");
const TITEL_RECHNER = "Für Kunden aus Deutschland und der Schweiz mit Kapital: Rahmen wählen, Honorar sehen, Prüfung starten.";
ok((seite.match(new RegExp(`title="${TITEL_RECHNER.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`, "g")) ?? []).length === 2, "Titel am Honorarrechner-Knopf (Leiste und Box) wie im Bauplan");
const kopieren = seite.split("const honorarrechnerKopieren = async () => {")[1]?.split("\n  };\n")[0] ?? "";
ok(/const link = honorarrechnerUrl\(lead\?\.englisch \? "en" : "de"\);/.test(kopieren) && /navigator\.clipboard\.writeText\(link\)/.test(kopieren), "kopiert honorarrechnerUrl(lead?.englisch ? \"en\" : \"de\")");
ok((seite.match(/onClick=\{\(\) => void honorarrechnerKopieren\(\)\}/g) ?? []).length === 2, "beide Honorarrechner-Knöpfe rufen dieselbe Funktion");
ok(/"Termin bei Justin eintragen"/.test(seite) && /KI-Vorbereitung/.test(seite), "„Termin bei Justin eintragen“ (Name bleibt) und „KI-Vorbereitung“ sind da");
gleich(V.honorarrechnerUrl("de"), "https://fiaon.com/business/start", "honorarrechnerUrl(\"de\") — Pfad aus globalStartPfad() (Runde 2, T10; vorher verkaufPfad())");
gleich(V.honorarrechnerUrl("en"), "https://fiaon.com/en/business/start", "honorarrechnerUrl(\"en\")");
ok(V.GLOBAL_ANGEBOT_OEFFNEN.length >= 5 && V.GLOBAL_ANGEBOT_OEFFNEN[0].kunde === false && V.GLOBAL_ANGEBOT_OEFFNEN.some((s) => s.kunde), "GLOBAL_ANGEBOT_OEFFNEN: erst die Anweisung (E-576: das persönliche Angebot für DE/AT/CH mit Kapital, Honorarrechner als Zweitweg), dann Kundensätze");
{
  // Der Länder-Hinweis in der Box: dieselbe Regel wie die Info-Mail (infoMailLand).
  const hinweis = seite.split("const angebotLandHinweis = ")[1]?.split(";\n")[0] ?? "";
  ok(/land === "AT"/.test(hinweis) && /land === "ANDERES"/.test(hinweis) && /land === null/.test(hinweis) && /persönliche Weg|persönlicher Weg/.test(hinweis), "Länder-Hinweis: Österreich und andere Länder → persönlicher Weg, unbekannt → erst fragen");
  // Runde 2 (Fund T7): bei einem Lead zuerst das Land seiner Anfrage (lead.land vom Server), sonst Vorwahl und Mail-Endung.
  ok(/const angebotHinweis = aktiv \? angebotLandHinweis\(kartenLand\(aktiv, lead\)\) : null;/.test(seite) && /\{angebotHinweis && <p className="fk-angebot-land"/.test(box)
    // Runde 4 (Gegenprüfung 3, Fund 2): über infoMailKartenLand — dieselbe Regel wie die Route, und Österreich gewinnt immer.
    && /const kartenLand = \([^)]*\): SatzLand \| null =>\s*infoMailKartenLand\(l\?\.land, f\?\.telefon, f\?\.email\);/.test(seite),
    "… Lead: zuerst das Land seiner Anfrage (lead.land, T7), sonst Vorwahl und Mail-Endung — über infoMailKartenLand (Runde 4: Österreich gewinnt immer) — oben in der Box");
  ok(/land === "AT" \|\| land === "ANDERES" \? ` Achtung: \$\{angebotLandHinweis\(land\)\}` : ""/.test(kopieren), "… und beim Kopieren als „Achtung“ für Österreich und andere Länder");
}

// ═══════════════════════════════════════════════════════════════════════════
titel("C  KI-Vorbereitung: „Passender Weg:“ statt „Passendes Paket:“");
ok(/\{vorbereitung\.weg && <p className="fk-vb-weg"><b>Passender Weg:<\/b> \{String\(vorbereitung\.weg\)\}<\/p>\}/.test(seite), "Cockpit zeigt „Passender Weg:“ aus vorbereitung.weg");
ok(!/vorbereitung\.paket|Passendes Paket/.test(seite), "… und nie vorbereitung.paket / „Passendes Paket“");
{
  const lit = /const VORBEREITUNG_VERALTET = \/(.+)\/([a-z]*);/.exec(route);
  ok(!!lit, "Server: VORBEREITUNG_VERALTET steht als Muster da");
  const veraltet = lit ? new RegExp(lit[1], lit[2]) : /$^/;
  const alt = (o: Record<string, unknown>) => JSON.stringify({ kurzlage: "Ein Handelsbetrieb in Erfurt.", einstieg: "Sie liefern nach Texas?", fragen: [], ...o });
  ok(veraltet.test(alt({ paket: "global_banking — Kunden in den USA" })), "veraltet: Zwischenspeicher mit „paket“ (Global-Paket)");
  ok(veraltet.test(alt({ paket: "kein Paket, weil weder US-Bezug noch Kapitalbedarf erkennbar ist" })), "veraltet: Zwischenspeicher mit „paket“ (kein Paket)");
  ok(veraltet.test(alt({ einstieg: "Mit Global Banking hätten Sie …" })) && veraltet.test(alt({ einstieg: "global_vip" })), "veraltet: Global-Paket als Name oder Schlüssel im Text");
  ok(veraltet.test(alt({ paket: "business_pro" })) && veraltet.test(alt({ x: "business_enterprise" })), "veraltet: die Business-Abos (E-188) wie vorher");
  ok(!veraltet.test(alt({ weg: "honorarrechner — Wohnsitz Deutschland, will Kapital" })), "gültig: neue Vorbereitung mit „weg“");
  ok(!veraltet.test(alt({ kurzlage: "Ein Paketdienst mit Paketzustellung in Leipzig.", weg: "noch offen, weil kein US-Bezug erkennbar ist" })), "gültig: das Wort „Paket“ in der Kurzlage (Paketdienst) macht nichts veraltet");
  const vb = block(routeRoh, 'router.post("/agent/firmen/:id/vorbereitung"');
  // Runde 4 (Gegenprüfung 3, Fund 4): dazu „nicht für Österreich ohne Anfrage“ (atKalt) — sonst zeigte er bis zu sieben Tage lang einen Einstieg fürs Telefon.
  // Runde 5 (Gegenprüfung 4, Technik-Fund 9): für Österreich ohne Anfrage gilt eine gespeicherte Vorbereitung, die den Hinweis schon trägt
  // (vorher NIE — jeder Klick kostete einen KI-Aufruf); die Karte wird EINMAL gelesen und unten wiederverwendet.
  ok(/if \(\(!atKalt \|\| mitHinweis\) && cache\?\.notiz && !VORBEREITUNG_VERALTET\.test\(String\(cache\.notiz\)\)\)/.test(vb)
    && /const mitHinweis = !!cache\?\.notiz && String\(cache\.notiz\)\.includes\(VB_AT_KALT\);/.test(vb),
    "Server: Zwischenspeicher nur, wenn er nicht veraltet ist (Muster wie E-188) — für Österreich ohne Anfrage nur mit dem Hinweis (Runde 5)");
  ok(/const karteVorab = await karteFuerVorbereitung\(firma\);\s*karteVorabGelesen = karteVorab;\s*const atKalt = karteVorab\.land === "AT" && !karteVorab\.lead;/.test(vb)
    && /const karte = karteVorabGelesen \?\? await karteFuerVorbereitung\(firma\);/.test(vb) && (vb.match(/await karteFuerVorbereitung\(firma\)/g) ?? []).length === 2,
    "Server (Runde 5): die Karte EINMAL lesen — atKalt aus ihr (Land der Karte bzw. der Anfrage, kein Lead), unten wiederverwendet");
  // Der Hinweis-Satz, an dem die Route eine gespeicherte Vorbereitung erkennt, ist derselbe, den die Anweisung der KI vorschreibt.
  ok(V.globalVorbereitungSystem().includes(V.VB_AT_KALT) && V.vorbereitungKarteZeile({ lead: false, land: "AT" }).includes(V.VB_AT_KALT),
    "Runde 5: VB_AT_KALT steht in der Anweisung und in der Karten-Zeile für Österreich ohne Anfrage");
  ok(/delete v\.paket;/.test(vb) && vb.indexOf("delete v.paket;") < vb.indexOf("INSERT INTO fiaon_firmen_log"), "Server: ein „paket“ des Modells fällt weg, bevor die Vorbereitung gespeichert wird");
  ok(/const system = globalVorbereitungSystem\(\);/.test(vb), "Server: die Anweisung kommt aus globalVorbereitungSystem()");
  const sys = V.globalVorbereitungSystem();
  // E-576 (17.12.2026): „honorarrechner“ → „angebot“ (das persönliche Angebot E-578 für Deutschland, Österreich und die Schweiz).
  ok(/"weg":"angebot\|persoenlich\|miami\|ohne_kapital\|bestand/.test(sys) && !/"paket":/.test(sys), "die Anweisung verlangt „weg“, nicht „paket“ (A1; E-576: „angebot“ statt „honorarrechner“)");
}

// ═══════════════════════════════════════════════════════════════════════════
titel("D  POST /agent/firmen/:id/abschluss → 410 (kein Antrag, keine Bestellung)");
const SATZ_410 = "„Abschluss am Telefon“ gibt es seit dem einen Produkt (E-509) nicht mehr: Das Angebot fordert der Kunde im Honorarrechner an (fiaon.com/business/start) — am besten gemeinsam im Erstgespräch.";
{
  const ab = block(routeRoh, 'router.post("/agent/firmen/:id/abschluss"');
  ok(ab.length > 0 && /res\.status\(410\)\.json\(\{/.test(ab) && /ok: false/.test(ab), "Quelltext: antwortet 410 mit ok:false");
  ok(!/sqlPool|ensureFirmen|fetch\(|application|INSERT|UPDATE|paket/i.test(ab.replace(/Honorarrechner|honorarrechnerUrl/g, "")), "Quelltext: keine Datenbank, kein Loopback auf /api/fiaon/application, kein Paket");
  ok(/^, requireAgent, /.test(ab), "Quelltext: weiter hinter requireAgent");
  const FR = (await import("../server/routes/fiaon-firmen")).default as any;
  const lage = FR.stack.find((l: any) => l.route?.path === "/agent/firmen/:id/abschluss" && l.route.methods.post);
  const { requireAgent } = await import("../server/routes/fiaon-agent");
  ok(lage?.route.stack.length === 2 && lage.route.stack[0].handle === requireAgent, "Router: /abschluss = requireAgent + Antwort");
  const antwort: { status: number; json: any } = { status: 200, json: null };
  const res: any = { status(c: number) { antwort.status = c; return res; }, json(j: any) { antwort.json = j; return res; }, setHeader() { return res; } };
  await lage?.route.stack.at(-1).handle({ body: { paket: "global_vip", email: "erika@beispiel.example", vorname: "Erika", nachname: "Beispiel" }, params: { id: "1" }, query: {}, headers: {}, agent: { id: 1, name: "Pruef Vertrieb" } }, res);
  gleich(antwort, { status: 410, json: { ok: false, error: SATZ_410 } }, "echter Aufruf (mit altem Paket-Formular): 410 und der Satz aus dem Bauplan");
  ok(!/\bverkaufbarePakete\b|\bglobalStartUrl\b|ag[123]: (true|false)|\/api\/fiaon\/application|einmalig/.test(route), "Route ohne Paket-Katalog, Auftragslink, Zustimmungsfelder, Loopback und „einmalig“ (Importe entfernt)");
}

// ═══════════════════════════════════════════════════════════════════════════
titel("E  Info-Mail-Route: Land und Gesprächsperson (Bauplan A2.4), der Rest wie vorher");
{
  const mail = block(routeRoh, 'router.post("/agent/firmen/:id/mail"');
  ok(/import \{[^}]*\binfoMailGespraechMit\b[^}]*\binfoMailLand\b[^}]*\} from "@shared\/fiaon-global-vertrieb"/.test(routeRoh), "Import: infoMailGespraechMit und infoMailLand aus shared/fiaon-global-vertrieb.ts");
  // Runde 2 (Fund T7), vorher → nachher: „land = infoMailLand(firma.telefon, firma.email)“ → bei einem Lead zuerst das Land der Anfrage.
  // Runde 4 (Gegenprüfung 3, Fund 2): über infoMailKartenLand — Österreich gewinnt immer (vorher „urteil.land ?? infoMailLand(…)“).
  ok(/const land = infoMailKartenLand\(urteil\.land, firma\.telefon, firma\.email\);/.test(mail), "land = infoMailKartenLand(urteil.land, firma.telefon, firma.email) — Lead: zuerst das Land der Anfrage (T7), Österreich gewinnt immer (Runde 4)");
  ok(/const gespraechMit = istLeadFassung \? infoMailGespraechMit\(await lp\.gespraechsLageLesen\(\)\) : "";/.test(mail), "gespraechMit = infoMailGespraechMit(await gespraechsLageLesen()) — nur in der Lead-Fassung");
  // Runde 3 (Fund K2-8), vorher → nachher: „angebot: letzter Anruf === erreicht_antrag“ für jeden Lead → eine eigene Zeile, die
  // zusätzlich seine Formular-Antworten prüft (Abschnitt K).
  ok(/globalInfoMail\(\{[\s\S]*?art: urteil\.art, land, lead: istLeadFassung \? \{ link: urteil\.link!, gespraechMit, angebot \} : null,[\s\S]*?\}\)/.test(mail),
    "globalInfoMail bekommt land und lead { link, gespraechMit, angebot } — angebot nach „macht den Antrag“ (K20), seit Runde 3 nur mit passenden Antworten (K2-8)");
  const mailCode = ohneKommentare(mail);
  ok(!/globalKalenderPerson/.test(mailCode) && !/\|\| "Justin Schwarzott"/.test(mailCode), "vorher globalKalenderPerson()…name || „Justin Schwarzott“ — weg");
  ok(/darfAnEmpfaenger\(String\(firma\.email\)\.trim\(\), "firmen_info"\)/.test(mail) && /INTERVAL '7 days' LIMIT 1/.test(mail), "Bremsen wie vorher: Frequenzbremse und eine Info-Mail je 7 Tage");
  ok(/lp\.infoMailUrteil\(/.test(mail) && /if \(urteil\.sperre\) return res\.status\(409\)/.test(mail), "Sperren wie vorher: infoMailUrteil");
  ok(/if \(istLeadFassung\) \{\s*const \{ radarBankVorbehalt \}/.test(mail), "Bank-Satz-Wand für die Lead-Fassung wie vorher");
  ok(/neueMailSendenMitFaden\("welcome@fiaon\.com", \{ vonName: "FIAON Global", an, betreff, text, html, antwortAn \}\)/.test(mail), "Absender wie vorher: welcome@ als „FIAON Global“");
  ok(/const antwortAn = urteil\.lead \? \{ email: "js@fiaon\.com", name: "Justin Schwarzott" \}/.test(mail), "Antwort-an wie vorher: Business-Lead → Justin, sonst Visitenkarte bzw. welcome@");
  ok(/lp\.infoMailVermerken\(urteil\.anfrageId, an, betreff\)/.test(mail) && /event: "global_info"/.test(mail), "Protokoll wie vorher: infoMailVermerken bzw. mailProtokoll");
  ok(/res\.json\(\{ ok: true, lead: urteil\.lead, antwortAn: antwortAn\.email, fassung \}\)/.test(mail) && /const fassung = infoMailFassung\(land\);/.test(mail), "Antwort nennt antwortAn und (Runde 2, K6) die Fassung — nur zur Anzeige im Cockpit");
  ok(/Antworten gehen an \$\{r\.json\?\.antwortAn \|\| "deine Firmenadresse"\}/.test(seite) && !/Antworten gehen an Justin\.\"\)/.test(seite), "Cockpit: bei Kaltakquise die echte Antwort-Adresse statt „Antworten gehen an Justin“");
}

// ═══════════════════════════════════════════════════════════════════════════
titel("F  Texte im Cockpit: die Gesprächsperson, der frühere Paketwunsch, keine Paket-Wörter");
ok(!/Justin liest/.test(seite), "kein „Justin liest …“ mehr");
ok(seite.includes("wer das Erstgespräch führt, liest sie vorher") && seite.includes("wer das Erstgespräch führt, liest deine Sätze vorher") && seite.includes("Wer das Erstgespräch führt, liest das vorher"), "„wer das Erstgespräch führt, liest … vorher“ (Pflicht-Hinweis, Meldung, Fehler im Termin-Eintrag)");
ok(/\(PFLICHT_NOTIZ_ERGEBNISSE as readonly string\[\]\)\.includes\(wert\) \? `Festgehalten — wer das Erstgespräch führt/.test(seite), "… nur nach „Interesse“/„Termin“ (nicht nach „kein Interesse“)");
ok(seite.includes("<b>FIAON Global · früherer Paketwunsch (alte Preisliste, gilt nicht mehr):</b> {aktiv.paketwunsch}") && !seite.includes("Paketwunsch:"), "„Paketwunsch:“ → „früherer Paketwunsch (alte Preisliste, gilt nicht mehr):“");
ok(!/paket/i.test(seite.replace("früherer Paketwunsch (alte Preisliste, gilt nicht mehr)", "").replace(/aktiv\.paketwunsch/g, "")), "sonst nirgends „Paket“ im Cockpit-Code");
// Runde 2: „bekommt „Termin steht““ ist wieder erlaubt — aber NUR im Zweig, in dem Justin selbst führt (fuehrtJustin, siehe J).
ok(!/Lade Justins Zeiten|\|\| "Justin"|Termin bei Justin eingetragen/.test(seite) && (seite.match(/bekommt „Termin steht“/g) ?? []).length === 1
  && /fuehrtJustin \? `\$\{r\.json\.bei\} bekommt „Termin steht“ mit deiner Notiz`/.test(seite),
  "kein „Lade Justins Zeiten“, kein „Justin“ als Ersatzname, kein „Termin bei Justin eingetragen“; „bekommt „Termin steht““ nur, wenn Justin führt");
ok(/Erstgespräch bei \$\{justin\.person\.vorname\} eintragen/.test(seite) && /"Erstgespräch eintragen — 30 Minuten, die Gesprächsperson ruft an"/.test(seite), "Termin-Eintrag: die Gesprächsperson beim Vornamen, ohne Person neutral");
ok(/zwei Zeiten zwischen 9 und 12 Uhr an, die früheste zuerst, binnen 24 Stunden/.test(seite), "Termin-Eintrag: die Zeiten-Regel aus dem Team-Leitfaden");
ok(/termin_eingetragen: "FIAON Global — Termin eingetragen"/.test(seite), "Verlauf: „Termin eingetragen“ (bei wem, steht in der Zeile)");
ok(/E-556 \(08\.12\.2026/.test(seiteRoh.slice(0, seiteRoh.indexOf("import "))) && /E-556 \(08\.12\.2026/.test(routeRoh.slice(0, routeRoh.indexOf("import "))), "Kopfkommentare tragen den E-556-Vermerk");
ok(/"Bitte eine Telefonnummer eintragen — die Gesprächsperson ruft an\."/.test(route) && !/Justin ruft an\./.test(route), "Route: „die Gesprächsperson ruft an“ statt „Justin ruft an“");
{
  // Die Texte, die DU im Cockpit liest: kein verbotenes Wort aus der Wortwand E-510 in einer Aussage (Anweisungen dürfen
  // verbotene Wörter nennen — hier nennt keine eines).
  const texte = Array.from(seite.matchAll(/"([^"\n]{12,})"|`([^`\n]{12,})`|>([^<>{}\n]{12,})</g)).map((m) => m[1] ?? m[2] ?? m[3] ?? "");
  for (const [wort, warum] of [[/\bbis zu\b/i, "„bis zu“"], [/Festpreis|Einmalpreis/i, "Festpreis/Einmalpreis"], [/garantiert|Garantie/i, "Garantie"], [/keine Zusage|unverbindlich/i, "„keine Zusage“/„unverbindlich“"],
    [/\bBeratung|\bberaten\b|Beratungsgespräch/, "Beratung"], [/kostenlos/i, "kostenlos"], [/\bExpress\b/i, "Express"], [/Team vor Ort/i, "Team vor Ort"], [/Kartenleiter|Steuerersparnis/i, "Kartenleiter/Steuerersparnis"],
    [/(Bank|Institut) entscheidet|entscheidet allein/i, "Institut-Satz"], [/Steuerberater|Partner-Anw|Rechtsanw/i, "Partner-Fachleute"], [/Herr Schwarzott/, "„Herr Schwarzott“"], [/northwest/i, "Partnername"]] as const) {
    const fund = texte.filter((t) => wort.test(t));
    ok(fund.length === 0, `Cockpit-Texte ohne ${warum}`, fund);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
titel("G  Was andere Prüfstände lesen, steht wörtlich da");
for (const [stueck, wer] of [
  ["globalLeitfaden()", "pruef-pakete (Leitfaden aus der gemeinsamen Quelle)"],
  ['wert === "erreicht_antrag" ? " Das WhatsApp-Ja ist nicht gemerkt', "pruef-mara-business A9"],
  ["nicht bei „macht den Antrag“", "pruef-mara-business A9"],
  ['TELEFON_JA_ERGEBNISSE } from "@shared/fiaon-whatsapp-erlaubnis"', "pruef-mara-business A9"],
  ["Rückruf vereinbart? Tag und Uhrzeit eintragen", "pruef-lead-takt A10"],
  ["rueckrufZeit: mitRueckruf", "pruef-lead-takt A10"],
  ["<b>{firmaAnzeige(f)}</b>", "pruef-lead-takt A11"],
  ["<h2>{firmaAnzeige(aktiv)}</h2>", "pruef-lead-takt A11"],
  ["Möchte auch per WhatsApp (am Telefon gefragt)", "pruef-lead-takt A12"],
  ["GLOBAL_WA_TELEFON_SATZ", "pruef-lead-takt A12"],
] as const) ok(seiteRoh.includes(stueck), `Cockpit: „${stueck}“ (${wer})`);
ok(seiteRoh.indexOf("fk-wa-ja") > 0 && seiteRoh.indexOf("fk-wa-ja") < seiteRoh.indexOf('<div className="fk-ergebnisse">'), "Cockpit: das WhatsApp-Häkchen steht über den Ergebnis-Knöpfen (pruef-lead-takt A12)");
ok(/mitWa \? \{ whatsapp_ja: true \}/.test(seiteRoh.split("const justinEintragen")[1] ?? ""), "Cockpit: „Termin bei Justin eintragen“ nimmt das WhatsApp-Ja mit (pruef-lead-takt A12)");
ok(!/firmen-radar|ChefRadar/.test(seiteRoh) && !seiteRoh.includes("39,99"), "Cockpit: kein Firmen-Radar, kein Business-Abo-Preis (pruef-radar, pruef-pakete)");
for (const [stueck, wer] of [
  ["globalInfoMail(", "pruef-pakete 7"],
  ["globalVorbereitungSystem()", "pruef-pakete 7"],
  ["export async function globalLeadStandSetzen(", "pruef-lead-takt"],
  ["istBusinessLead(firma)", "pruef-lead-takt"],
  ["anrufNotizPruefen(", "pruef-lead-takt"],
  ["terminGebuchtFuerFirma(id)", "pruef-lead-takt"],
  ["infoMailUrteil(", "pruef-lead-mails A17"],
  ["infoMailVermerken(", "pruef-lead-mails A17"],
  ['vonName: "FIAON Global"', "pruef-lead-mails A17"],
] as const) ok(routeRoh.includes(stueck), `Route: „${stueck}“ (${wer})`);
ok(!/ag[123]: true/.test(routeRoh) && !/"business_starter"|"business_pro"|"business_ultra"|"business_enterprise"/.test(routeRoh) && !routeRoh.includes("Geschäftspakete ab 39,99"), "Route: keine Zustimmung, die niemand gab, keine business_*-Liste (pruef-pakete 7)");
{
  const ergebnisse = /const ERGEBNISSE = new Set\(\[([\s\S]*?)\]\)/.exec(routeRoh)?.[1] ?? "";
  ok(/"erreicht_interesse"/.test(ergebnisse) && /"nicht_erreicht"/.test(ergebnisse) && /"erreicht_antrag"/.test(ergebnisse), "Route: die sieben Ergebnisse (pruef-e554-cockpit)");
  const web = routeRoh.split("async function websiteText(")[1]?.split("\n}\n")[0] ?? "";
  ok(/sicherAbrufen\(/.test(web) && !/redirect:\s*"follow"/.test(web), "Route: KI-Vorbereitung liest Websites nur über den Netzschutz (pruef-lead-dossier)");
  const jt = block(routeRoh, 'router.post("/agent/firmen/:id/justin-termin"');
  ok(/whatsappJaGewaehlt\(b\.felder\)/.test(jt) && /ergebnis: "erreicht_termin"/.test(jt) && /telefon: kontakt\.telefon \}\)/.test(jt), "Route: „Termin bei Justin eintragen“ unverändert (pruef-lead-takt A12, pruef-mara-business A9)");
  const telJa = routeRoh.split("async function telefonJaMerken(")[1]?.split("\n}\n")[0] ?? "";
  ok(/ein\.ergebnis === "erreicht_antrag"/.test(telJa) && /String\(ein\.telefon \?\? ""\)\.trim\(\) \|\| \(ein\.firma\.telefon/.test(telJa), "Route: telefonJaMerken unverändert (pruef-mara-business A9)");
  ok(routeRoh.includes("const notizZeile = `FIAON Global (${heute.split(\"-\").reverse().join(\".\")}): ${ein.verlauf}`.slice(0, 600);"), "Route: globalLeadAufnehmen unverändert (pruef-firmen-trennen)");
}

// ═══════════════════════════════════════════════════════════════════════════
titel("H  Die Info-Mail, wie die Route sie baut (erfundene Firmen, *.example)");
{
  const LINK = "https://fiaon.com/g/AbCdEfGh23";
  const S2 = satz("S2");
  const KONTO_CH = weitererSatz("KONTO-CH");
  const faelle: { name: string; telefon: string; email: string; land: string | null }[] = [
    { name: "Deutschland (Vorwahl)", telefon: "+49 151 00000001", email: "erika@beispiel-handel.example", land: "DE" },
    { name: "Schweiz (Vorwahl)", telefon: "+41 79 000 00 01", email: "erika@beispiel-ag.example", land: "CH" },
    { name: "Österreich (Vorwahl)", telefon: "+43 660 0000001", email: "erika@beispiel-gmbh.example", land: "AT" },
    { name: "Österreich (Mail-Endung)", telefon: "0660 0000001", email: "info@beispiel.at", land: "AT" },
    { name: "anderes Land (USA)", telefon: "+1 305 555 0100", email: "erika@beispiel-llc.example", land: "ANDERES" },
    { name: "unbekannt (Ortsnummer, .example)", telefon: "030 1234567", email: "info@beispiel-firma.example", land: null },
  ];
  for (const f of faelle) gleich(V.infoMailLand(f.telefon, f.email), f.land, `infoMailLand: ${f.name}`);
  gleich(V.infoMailGespraechMit({ justin: true, name: null }), "unser Gründer Justin Schwarzott", "Gesprächsperson: Justin führt → „unser Gründer Justin Schwarzott“");
  gleich(V.infoMailGespraechMit({ justin: false, name: "Erika Beispiel" }), "Erika Beispiel aus unserem Team", "Gesprächsperson: jemand aus dem Team → „<Name> aus unserem Team“");
  gleich(V.infoMailGespraechMit({ justin: false, name: null }), "ein Mitglied unseres Teams", "Gesprächsperson: kein brauchbarer Name → „ein Mitglied unseres Teams“");
  const lagen = [{ justin: true as const, name: null }, { justin: false as const, name: "Erika Beispiel" }, { justin: false as const, name: null }];
  let anzahl = 0, gesperrtN = 0;
  for (const f of faelle) {
    const land = V.infoMailLand(f.telefon, f.email);
    for (const art of ["erreicht", "nicht_erreicht", "neutral"] as const) {
      for (const lage of [...lagen, null]) {
        // E-556 Runde 3 (Fund K2-1): was die Route gar nicht mehr sendet — die Kaltakquise-Mail nach Österreich ohne erreichtes Gespräch.
        const gesperrt = V.infoMailAtKalt({ land, lead: !!lage, erreicht: art === "erreicht" });
        if (gesperrt !== (land === "AT" && !lage && art !== "erreicht")) ok(false, `K2-1: gesperrt genau bei Österreich, Kaltakquise, kein erreichtes Gespräch: ${f.name} · ${art} · ${lage ? "Lead" : "Kaltakquise"}`);
        if (gesperrt) { gesperrtN++; continue; }
        // null = Kaltakquise (keine Anfrage); sonst die Lead-Fassung mit der Gesprächsperson wie in der Route.
        const lead = lage ? { link: LINK, gespraechMit: V.infoMailGespraechMit(lage) } : null;
        const { betreff, text } = V.globalInfoMail({ ansprechpartner: "Erika Beispiel", firma: "Beispiel Handel GmbH", agentName: "Max Muster", art, land, lead });
        anzahl++;
        const wo = `${f.name} · ${art} · ${lage ? (lage.justin ? "Lead, Justin führt" : lage.name ? "Lead, Team" : "Lead, ohne Namen") : "Kaltakquise"}`;
        const wand = wandPruefen(`${betreff}\n${text}`);
        if (wand.length) ok(false, `Hauswand ohne Fund: ${wo}`, wand.map((w: any) => w.treffer ?? w));
        const bank = radarBankVorbehalt(text);
        if (bank) ok(false, `kein Bank-Satz: ${wo}`, bank);
        const verboten = /Festpreis|Einmalpreis|\bPaket|Team vor Ort|Global (Struktur|Banking|Kapital|VIP)|kostenlos|\bBeratung|Herr Schwarzott|Steuerberater|Partner-Anw|northwest|bis zu|garantiert/i.exec(text);
        if (verboten) ok(false, `kein Wort aus der Wortwand E-510: ${wo}`, verboten[0]);
        if (lead && !text.includes(`Ihr Erstgespräch führt ${lead.gespraechMit}:`)) ok(false, `Lead-Fassung nennt die Gesprächsperson: ${wo}`);
        if (lead && !text.includes(LINK)) ok(false, `Lead-Fassung trägt den Terminlink: ${wo}`);
        if (lead && /€/.test(text)) ok(false, `Lead-Fassung ohne Preisliste: ${wo}`);
        if (land === "AT" || land === null) {
          const at = /€|Finanzierung|Auszahlung|Unternehmensberatung|\bKonto|Konten|\bKarte|Kreditkarte|business\/start/.exec(text);
          if (at) ok(false, `Österreich/unbekannt: ohne Beträge, Finanzierung, Konto, Karte, Unternehmensberatung, Honorarrechner: ${wo}`, at[0]);
        }
        if (land === "CH" && text.includes(S2)) ok(false, `Schweiz: kein Konto-/Karten-Satz S2: ${wo}`);
        if (land === "CH" && !lead && !text.includes(KONTO_CH)) ok(false, `Schweiz (Kaltakquise): KONTO-CH steht drin: ${wo}`);
        // E-556 Runde 3 (Fund K2-5): ein anderes Land wie die Schweiz — kein S2, kein Konto- oder Kartenwort, kein Schritt zu Konten
        // oder Finanzierung; in der Kaltakquise KONTO-CH und der Leitfaden-Satz für ein anderes Land.
        if (land === "ANDERES" && (text.includes(S2) || /\bKonto|Konten|\bKarte|Kreditkarte|Konten — Karten|\n\d\. /.test(text))) ok(false, `anderes Land: kein Konto-/Karten-Satz, keine nummerierte Schritte-Liste (K2-5): ${wo}`);
        if (land === "ANDERES" && !lead && !(text.includes(KONTO_CH) && text.includes("Für Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.") && text.includes(satz("S12")))) ok(false, `anderes Land (Kaltakquise): KONTO-CH, „Für Ihren Wohnsitz …“ und das Honorar S12 stehen drin (K2-5): ${wo}`);
        if ((land === "DE" || land === "CH") && !text.includes(V.honorarrechnerUrl("de"))) ok(false, `Deutschland/Schweiz: der Honorarrechner steht drin: ${wo}`);
        if ((land === "AT" || land === "ANDERES" || land === null) && text.includes("business/start")) ok(false, `Österreich/anderes Land/unbekannt: kein Honorarrechner: ${wo}`);
      }
    }
  }
  // E-556 Runde 2 (Fund K20): nach „macht den Antrag“ (Art „erreicht“, angebot: true) — dieselben Wände, dazu der Weg zum Angebot
  // nur für Deutschland und die Schweiz.
  const WEG = "Ihre persönliche Prüfung starten Sie auf fiaon.com im Honorarrechner. Ihr Honorar sehen Sie, bevor Sie sich festlegen:";
  for (const f of faelle) for (const lage of lagen) {
    const land = V.infoMailLand(f.telefon, f.email);
    const { betreff, text } = V.globalInfoMail({ ansprechpartner: "Erika Beispiel", firma: "Beispiel Handel GmbH", agentName: "Max Muster", art: "erreicht", land,
      lead: { link: LINK, gespraechMit: V.infoMailGespraechMit(lage), angebot: true } });
    anzahl++;
    const wo = `${f.name} · Lead nach „macht den Antrag“ · ${lage.justin ? "Justin führt" : lage.name ? "Team" : "ohne Namen"}`;
    if (wandPruefen(`${betreff}\n${text}`).length || radarBankVorbehalt(text)) ok(false, `Wände ohne Fund: ${wo}`);
    if (/€|Festpreis|Einmalpreis|\bPaket|Team vor Ort|kostenlos|\bBeratung|Herr Schwarzott|Steuerberater|Partner-Anw|northwest|bis zu|garantiert/i.test(text)) ok(false, `kein Wort aus der Wortwand E-510, kein Betrag: ${wo}`);
    if ((land === "DE" || land === "CH") !== text.includes(`${WEG}\n${V.honorarrechnerUrl("de")}`)) ok(false, `der Weg zum Angebot genau bei Deutschland und der Schweiz: ${wo}`);
    if ((land === "AT" || land === null) && /Finanzierung|Unternehmensberatung|\bKonto|\bKarte|business\/start/.test(text)) ok(false, `Österreich/unbekannt: vorsichtig auch nach „macht den Antrag“: ${wo}`);
  }
  ok(rot.filter((r) => /: (Deutschland|Schweiz|Österreich|anderes|unbekannt)/.test(r)).length === 0, `${anzahl} Info-Mail-Fassungen (6 Länder-Fälle × 3 Arten × Lead mit drei Gesprächslagen + Kaltakquise, dazu Lead nach „macht den Antrag“): Wände, Länder, Gesprächsperson`);
  // E-556 Runde 3 (Fund K2-1): 2 Österreich-Fälle × 2 Arten ohne erreichtes Gespräch (nicht erreicht, ohne Anruf) × Kaltakquise.
  ok(gesperrtN === 4, `K2-1: vier Fassungen gehen gar nicht mehr hinaus — Kaltakquise nach Österreich ohne erreichtes Gespräch (${gesperrtN})`);
}

// ═══════════════════════════════════════════════════════════════════════════
titel("I  Dieselben Namen wie im Leitfaden (Teil A1) und im Rundgang (Teil B): Was sie nennen, zeigt die Seite");
{
  // E-576 (17.12.2026): dazu „Persönliches Angebot erstellen“ — Leitfaden, KI-Vorbereitung und Copilot nennen den Knopf (E-578).
  const KNOEPFE = ["Angebot gemeinsam öffnen", "Honorarrechner-Link kopieren", "Info-Mail senden", "Termin bei Justin eintragen", "Passender Weg", "KI-Vorbereitung", "Persönliches Angebot erstellen"];
  const leitfaden = V.globalLeitfaden().flatMap((b) => b.s.map((s) => s.text)).join("\n");
  const rundRoh = lies("client/src/pages/agent/rundgaenge.ts");
  const rund = (rundRoh.split("export const RUNDGANG_FIRMEN: RundgangSchritt[] = [")[1]?.split("\n];\n")[0] ?? "").split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
  ok(rund.length > 500, "Rundgang „Firmenkunden“ gefunden");
  for (const name of KNOEPFE) {
    const imLeitfaden = leitfaden.includes(`„${name}“`);
    const imRundgang = rund.includes(`„${name}`);
    if (imLeitfaden || imRundgang) ok(seite.includes(name), `„${name}“ (${[imLeitfaden ? "Leitfaden" : "", imRundgang ? "Rundgang" : ""].filter(Boolean).join(" und ")}) steht auf der Seite`);
  }
  ok(["Angebot gemeinsam öffnen", "Honorarrechner-Link kopieren"].every((n) => leitfaden.includes(`„${n}“`)), "der Leitfaden nennt beide neuen Knöpfe (Block „Abschluss: die Prüfung“, E-597)");
  for (const alt of ["Abschluss am Telefon", "Auftragslink kopieren", "Passendes Paket"]) {
    ok(!leitfaden.includes(alt) && !rund.includes(alt), `weder Leitfaden noch Rundgang nennen „${alt}“ (gibt es auf der Seite nicht mehr)`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
titel("J  E-556 Runde 2 (N1a): Land der Anfrage, Terminlink, Fassung, KI-Vorbereitung, WhatsApp ehrlich, Termin-Meldung, Raum Global");
{
  const mail = block(routeRoh, 'router.post("/agent/firmen/:id/mail"');
  // T12 — vorher ging an einen Lead ohne Terminlink still die Kaltakquise-Fassung mit Beträgen hinaus.
  const t12 = mail.indexOf('if (urteil.lead && !urteil.link) return res.status(502).json({ ok: false, error: "Der Terminlink konnte nicht erzeugt werden — bitte noch einmal versuchen." });');
  ok(t12 > 0 && t12 > mail.indexOf("if (urteil.sperre)") && t12 < mail.indexOf("globalInfoMail({") && t12 < mail.indexOf("neueMailSendenMitFaden("),
    "T12: Lead ohne Terminlink → 502, nach der Sperre, vor dem Text und vor dem Senden (nichts geht hinaus)");
  ok(/INFO_MAIL_FASSUNG_WORT\[fassung\]/.test(mail), "K6: das Protokoll im Verlauf nennt die Fassung");
  ok(/const fassung = INFO_MAIL_FASSUNG_WORT\[r\.json\?\.fassung as InfoMailFassung\] \?\? null;/.test(seite) && (seite.match(/\$\{alsFassung\}/g) ?? []).length === 2,
    "K6: das Cockpit nennt die Fassung in der Erfolgsmeldung (Lead und Kaltakquise)");
  ok(/Die Fassung richtet sich nach dem Land \(bei einem Lead zuerst aus seiner Anfrage, sonst Vorwahl oder Mail-Endung; zeigt eine davon Österreich, gilt immer Österreich\)/.test(seite),
    "K6: schon vor dem Senden sagt der Knopf, wonach sich die Fassung richtet — Runde 5: auch „zeigt eine davon Österreich, gilt immer Österreich“");
  // T7 auch im Cockpit: Die Karte eines Leads trägt das Land seiner Anfrage (EINE Abfrage, nur Lesen) — Box und Kopier-Knopf nehmen es.
  const karteLead = routeRoh.split("async function leadStandFuerKarte(")[1]?.split("\n}\n")[0] ?? "";
  const anfrageLandQ = routeRoh.split("async function anfrageLand(")[1]?.split("\n}\n")[0] ?? "";
  // Runde 3 (Funde T2-8/K2-16), vorher → nachher: „leadLand(a.land) … spalte ?? infoMailLand(a.telefon, a.email)“ → landWieLeadLage(a),
  // genau die Reihenfolge der Lead-Lage (eine unbekannte Auslandsvorwahl entscheidet nichts mehr; dann die Mail-Endung).
  ok(/return stand \? \{ \.\.\.stand, land: await anfrageLand\(stand\.anfrageId\) \} : stand;/.test(karteLead)
    && /SELECT land, telefon, email FROM fiaon_anfragen WHERE id = \$\{anfrageId\}/.test(anfrageLandQ) && /return a \? landWieLeadLage\(a\) : null;/.test(anfrageLandQ)
    && !/INSERT|UPDATE|DELETE/.test(anfrageLandQ),
    "T7 im Cockpit: die Karte eines Leads trägt das Land seiner Anfrage (Spalte → Vorwahl → Mail-Endung wie die Lead-Lage, eine Abfrage, nur Lesen)");
  ok(/const land = kartenLand\(aktiv, lead\);/.test(kopieren), "T7 im Cockpit: auch „Honorarrechner-Link kopieren“ warnt nach dem Land der Anfrage");

  // T4/K21/K5 — die KI-Vorbereitung bekommt Kontakt (Lead/Kaltakquise) und Land.
  const vb = block(routeRoh, 'router.post("/agent/firmen/:id/vorbereitung"');
  ok(/const karte = karteVorabGelesen \?\? await karteFuerVorbereitung\(firma\);/.test(vb) && /\$\{vorbereitungKarteZeile\(karte\)\}/.test(vb) && vb.indexOf("const karte = karteVorabGelesen") > vb.indexOf("VORBEREITUNG_VERALTET.test"),
    "T4/K21/K5: die KI bekommt EINE Zeile mit Kontakt und Land — nach dem Zwischenspeicher (Runde 5: die schon gelesene Karte)");
  const kfv = routeRoh.split("async function karteFuerVorbereitung(")[1]?.split("\n}\n")[0] ?? "";
  ok(/takt\.istBusinessLead\(firma\)/.test(kfv) && /leadLageLesen\(bl\.anfrageId\)/.test(kfv) && /leadLand\(lage\.land\)/.test(kfv) && /infoMailKartenLand\(land, firma\?\.telefon, firma\?\.email\)/.test(kfv),
    "… Lead: istBusinessLead, das Land der Anfrage (leadLageLesen → leadLand), sonst Vorwahl und Mail-Endung — über infoMailKartenLand (Runde 4)");
  ok(kfv.length > 200 && !/infoMailUrteil|leadCodeSichern|INSERT|UPDATE|DELETE/.test(kfv), "… nur Lesen: kein infoMailUrteil (legt einen Terminlink an), kein leadCodeSichern, kein Schreiben");

  // K4 — WhatsApp: nichts versprechen, was der Takt nicht hält.
  const WA_BED = "Mara schreibt ihm auf WhatsApp (8–20 Uhr), sobald Mara Business und ihr Takt im Lead-Motor an sind und Meta die passende Vorlage freigegeben hat (führt die Gesprächsperson: die neuen Vorlagen mit „_v2“).";
  // Dieselben zwei Bedingungen wie der Rundgang (Teil N3, Funde K15/T11): Schalter von Mara Business und Metas Freigabe — nicht die KI-Pause.
  ok(seite.includes(`const WA_BEDINGUNG = "${WA_BED}";`) && (seite.match(/\$\{WA_BEDINGUNG\}/g) ?? []).length === 2, "K4: eine Bedingung (Mara Business an, Vorlage bei Meta, …_v2) für beide Meldungen nach dem WhatsApp-Ja");
  ok(seite.includes(`${WA_BED.replace(/\.$/, "")} — nicht bei „macht den Antrag“, da führt ihn die Info-Mail.`),
    "K4: der Hinweis am Häkchen nennt dieselbe Bedingung (und behält „nicht bei „macht den Antrag““)");
  ok(!/Mara schreibt ihm \(8–20 Uhr\)\.|die Bestätigung kommt auch auf WhatsApp \(8–20 Uhr\)|Mara schreibt ihm auf WhatsApp \(8–20 Uhr\) —|KI-Pause/.test(seite), "K4: kein Versprechen ohne Bedingung mehr im Cockpit (und keine KI-Pause als Bedingung — der Takt hängt nicht an ihr)");
  ok(/Mara schreibt ihm auf WhatsApp \(8–20 Uhr\), sobald Mara Business und ihr Takt an sind und Meta die passende Vorlage freigegeben hat\.`/.test(routeRoh) && !/Mara schreibt ihm auf WhatsApp \(8–20 Uhr\)\.`/.test(routeRoh),
    "K4: auch die Zeile im Verlauf (telefonJaMerken) nennt die Bedingung");

  // Die Meldung nach „Termin bei Justin eintragen“ — gegen den Code von globalTerminBuchen.
  const eintragen = seite.split("const justinEintragen = async () => {")[1]?.split("\n  };\n")[0] ?? "";
  ok(/const fuehrtJustin = justin\?\.modus === "justin";/.test(eintragen) && eintragen.indexOf("const fuehrtJustin") < eintragen.indexOf("setJustin(null)")
    && /: `\$\{r\.json\.bei\} bekommt das Erstgespräch als Aufgabe mit Mail, samt deiner Notiz`/.test(eintragen) && /Der Lead hat die Bestätigung per Mail/.test(eintragen),
    "Termin-Meldung: führt Justin → „Termin steht“, sonst die Gesprächsperson mit Aufgabe und Mail (Modus aus justin-zeiten, vor setJustin(null) gelesen)");
  const termin = lies("server/lib/fiaon-global-termin.ts");
  const buchen = termin.split("export async function globalTerminBuchen(")[1]?.split("\n}\n")[0] ?? "";
  ok(/const justin = kalender\?\.modus === "justin";/.test(buchen) && /if \(!justin\) \{[\s\S]*?auftragFuerKunden\(/.test(buchen) && /if \(justin && \(lead\?\.anfrageId \|\| ein\.durch \|\| !dossierAn\)\) \{[\s\S]*?terminStehtAnstossen\(/.test(buchen)
    && /modus: a\.kalender\?\.modus \?\? "alt"/.test(routeRoh),
    "… und der Server tut genau das: globalTerminBuchen (Aufgabe ohne Justin, „Termin steht“ mit Justin); justin-zeiten liefert den Modus");

  // K13/T13 — der Raum Global nennt keinen Knopf, den es nicht gibt.
  const global = lies("client/src/pages/agent/global.tsx");
  const globalCode = ohneKommentare(global);
  ok(!/Auftragslink/.test(globalCode) && globalCode.includes("Im Raum Firmen liegen der Leitfaden, „Angebot gemeinsam öffnen“ und der Honorarrechner-Link.")
    && seite.includes("Angebot gemeinsam öffnen") && seite.includes("Honorarrechner-Link kopieren"), "K13/T13: Raum Global (kein Zugriff) — Leitfaden, „Angebot gemeinsam öffnen“, Honorarrechner-Link statt „Auftragslink“");

  // TERMIN_OHNE_KALENDER — ohne „Justin die Anruf-Karte“, der Knopfname bleibt.
  const { TERMIN_OHNE_KALENDER } = await import("../shared/fiaon-lead-takt");
  ok(!/Justin die Anruf-Karte/.test(TERMIN_OHNE_KALENDER) && /„Termin bei Justin eintragen“/.test(TERMIN_OHNE_KALENDER) && /wer das Erstgespräch führt, bekommt deine Notiz/.test(TERMIN_OHNE_KALENDER),
    "TERMIN_OHNE_KALENDER: wer das Erstgespräch führt, bekommt die Notiz (vorher „Justin die Anruf-Karte“); „Termin bei Justin eintragen“ bleibt (pruef-lead-takt)");

  // T10 — Cockpit und Global-Akte binden über fiaon-global-vertrieb.ts den Vertragsmotor nicht mehr ein (Import-Baum in shared/).
  const besucht = new Set<string>();
  const weiter = (datei: string): void => {
    if (besucht.has(datei)) return;
    besucht.add(datei);
    let q = "";
    try { q = lies(`shared/${datei}.ts`); } catch { return; }
    for (const m of q.matchAll(/from "\.\/([^"]+)"/g)) weiter(m[1]);
  };
  weiter("fiaon-global-vertrieb");
  // Die Preisquelle fiaon-global-verkauf-preise.ts ist ein Blatt ohne Importe (fiaon-global-saetze.ts bindet sie ein) — erlaubt.
  const motor = [...besucht].filter((d) => d === "fiaon-global-verkauf" || /^fiaon-global-angebot/.test(d));
  ok(besucht.size > 5 && motor.length === 0, `T10: fiaon-global-vertrieb.ts zieht weder fiaon-global-verkauf.ts noch den Vertragsmotor nach (${besucht.size} Dateien im Import-Baum)`, motor);
}

// ═══════════════════════════════════════════════════════════════════════════
titel("K  E-556 Runde 3 (Teil A): keine Kaltakquise-Mail nach Österreich, die Fassung unter dem Knopf, Angebot nur mit Kapital, Land wie die Lead-Lage");
{
  const mail = block(routeRoh, 'router.post("/agent/firmen/:id/mail"');
  ok(/import \{[\s\S]*?\binfoMailAtSperre, karteSelbstGemeldet, VB_AT_KALT,[\s\S]*?\bINFO_MAIL_AT_KALT, leadAngebotImHonorarrechner, landWieLeadLage,\s*\} from "@shared\/fiaon-global-vertrieb"/.test(routeRoh),
    "Route: Import der Bausteine aus shared/fiaon-global-vertrieb.ts (Runde 5: infoMailAtSperre, karteSelbstGemeldet, VB_AT_KALT; dazu INFO_MAIL_AT_KALT, leadAngebotImHonorarrechner, landWieLeadLage)");

  // K2-1 — Österreich: keine Kaltakquise-Mail. Die Route sperrt (409), bevor irgendein Text entsteht.
  // Runde 4 (Gegenprüfung 3, Fund 3 und Technik-Fund 3): „erreicht“ = sein Ja (infoMailNachJa); „Lead“ für die Sperre auch über istBusinessLead.
  // Runde 5 (Gegenprüfung 4, Technik-Funde 3 und 5): EINE reine Funktion mit denselben Eingaben wie das Cockpit, ohne Datenbank-Abzweig.
  const k21 = mail.indexOf("if (infoMailAtSperre({ land, anfrageLead: urteil.lead, selbstGemeldet: karteSelbstGemeldet(firma), ergebnis: letzter?.ergebnis })) {");
  ok(k21 > 0 && k21 > mail.indexOf("if (urteil.sperre)") && k21 > mail.indexOf("if (urteil.lead && !urteil.link)") && k21 > mail.indexOf("const land = infoMailKartenLand(")
    && k21 < mail.indexOf("infoMailGespraechMit(await lp.gespraechsLageLesen())") && k21 < mail.indexOf("globalInfoMail({") && k21 < mail.indexOf("neueMailSendenMitFaden(") && k21 < mail.indexOf("INSERT INTO fiaon_firmen_log"),
    "K2-1 Route: Österreich, kein Lead, kein Gespräch mit seinem Ja → 409 — nach den Sperren und dem Land, vor dem Text, dem Senden und dem Protokoll");
  ok(!/let leadFuerSperre|takt\.istBusinessLead\(/.test(mail) && /return res\.status\(409\)\.json\(\{ ok: false, error: INFO_MAIL_AT_KALT \}\);/.test(mail.slice(k21, k21 + 260)),
    "Runde 5 Route: kein eigener Datenbank-Schritt mehr für die Sperre (vorher istBusinessLead mit .catch) — die Sperre antwortet 409 mit dem Satz");
  ok(/const urteil = await lp\.infoMailUrteil\(\{ id, email: firma\.email \?\? null, telefon: firma\.telefon \?\? null \}/.test(mail),
    "Runde 5 Route: das Urteil mit der Kennung der Karte — dieselbe Anfrage wie die Stand-Leiste (anfrageZurFirma)");
  {
    // Das VERHALTEN der Sperre — dieselbe Funktion ruft das Cockpit (Mutationsprobe M7 der Gegenprüfung 4: vorher nur Quelltext).
    const sp = (land: any, anfrageLead: boolean, selbstGemeldet: boolean, ergebnis: unknown) => V.infoMailAtSperre({ land, anfrageLead, selbstGemeldet, ergebnis });
    gleich([sp("AT", false, false, null), sp("AT", false, false, "nicht_erreicht"), sp("AT", false, false, "erreicht_kein_interesse"), sp("AT", false, false, "erreicht_interesse"),
      sp("AT", false, false, "erreicht_termin"), sp("AT", false, false, "erreicht_antrag"), sp("AT", true, false, null), sp("AT", false, true, null),
      sp("DE", false, false, null), sp("CH", false, false, null), sp("ANDERES", false, false, null), sp(null, false, false, null)],
      [true, true, true, false, false, false, false, false, false, false, false, false],
      "Runde 5 · infoMailAtSperre: gesperrt NUR Österreich ohne Anfrage, nicht selbst gemeldet und ohne sein Ja (auch nach „kein Interesse“)");
    gleich([V.karteSelbstGemeldet({ quelle: "global" }), V.karteSelbstGemeldet({ global_am: "2026-12-01" }), V.karteSelbstGemeldet({ quelle: "import" }), V.karteSelbstGemeldet({}), V.karteSelbstGemeldet(null)],
      [true, true, false, false, false], "Runde 5 · karteSelbstGemeldet: Quelle „global“ oder global_am");
  }
  // infoMailUrteil nimmt mit der Kennung der Karte anfrageZurFirma (Verknüpfung über firma_id, dann Mail/Nummer — dieselben 60 Tage).
  ok(/const a = firma\.id\s*\? await import\("\.\/fiaon-lead-takt"\)\.then\(async \(m\) => \{ const id = await m\.anfrageZurFirma\(Number\(firma\.id\), lauf\);/.test(lies("server/lib/fiaon-global-lead-post.ts"))
    && /: await import\("\.\/fiaon-lead-weg"\)\.then\(\(m\) => m\.offeneAnfrageFuer\(firma\.email, firma\.telefon, lauf\)\)/.test(lies("server/lib/fiaon-global-lead-post.ts")),
    "Runde 5 · infoMailUrteil: mit Kennung die Anfrage der Karte (anfrageZurFirma), ohne Kennung wie bisher (offeneAnfrageFuer)");
  gleich(V.INFO_MAIL_AT_KALT, "Nach Österreich geht keine Kaltakquise-Mail — nur nach einem Gespräch mit Interesse oder an einen Lead, der sich selbst gemeldet hat.", "K2-1 (Runde 4): der Satz der Route — „nach einem Gespräch mit Interesse“");
  gleich([V.infoMailAtKalt({ land: "AT", lead: false, erreicht: false }), V.infoMailAtKalt({ land: "AT", lead: false, erreicht: true }), V.infoMailAtKalt({ land: "AT", lead: true, erreicht: false }),
    V.infoMailAtKalt({ land: "DE", lead: false, erreicht: false }), V.infoMailAtKalt({ land: "CH", lead: false, erreicht: false }), V.infoMailAtKalt({ land: "ANDERES", lead: false, erreicht: false }), V.infoMailAtKalt({ land: null, lead: false, erreicht: false })],
  [true, false, false, false, false, false, false], "K2-1: gesperrt nur Österreich ohne Lead und ohne „erreicht“ — nach einem Gespräch und beim Lead bleibt die Österreich-Fassung; unklares Land geht vorsichtig hinaus");
  // Der Leitfaden und die KI-Vorbereitung sagen dasselbe (Anruf): eine Anweisung statt eines Einstiegs.
  // E-597 (18.12.2026): der Block heißt jetzt „Der Anruf: Begrüßung und Einstieg“ (vorher „Erstanruf: Begrüßung und Bestätigung“).
  const b2 = V.globalLeitfaden().find((b) => b.t === "Der Anruf: Begrüßung und Einstieg")!.s;
  ok(b2.some((s) => !s.kunde && s.text === "Österreich: keine Kaltakquise — eine Firma aus Österreich rufst du nur an, wenn sie sich selbst gemeldet hat (Business-Lead).")
    && !b2.some((s) => s.kunde && /\[AT\]/.test(s.text)) && V.vorbereitungKarteZeile({ lead: false, land: "AT" }).includes("Österreich: keine Kaltakquise") && !V.vorbereitungKarteZeile({ lead: true, land: "AT" }).includes("keine Kaltakquise"),
    "K2-1: Leitfaden-Klappe (Anweisung statt „[AT] … Passt es gerade für drei Minuten?“) und die Zeile der KI-Vorbereitung (nur ohne Anfrage)");

  // K2-8 — der Weg zum Angebot nur, wenn seine Antworten dazu passen.
  ok(/const angebot = istLeadFassung && String\(letzter\?\.ergebnis \?\? ""\) === "erreicht_antrag" && \(land === "DE" \|\| land === "CH"\)\s*\? leadAngebotImHonorarrechner\(await lp\.antwortenDerAnfrage\(urteil\.anfrageId\)\.catch\(\(\) => \[\]\)\)\s*: false;/.test(mail),
    "K2-8 Route: angebot nur in der Lead-Fassung, nach „macht den Antrag“, für Deutschland und die Schweiz — und nur, wenn leadAngebotImHonorarrechner(seine Antworten) Ja sagt (nur Lesen; Störung = nein)");
  const post = lies("server/lib/fiaon-global-lead-post.ts");
  ok(/export async function antwortenDerAnfrage\(anfrageId: number \| null \| undefined, lauf: Lauf = sqlPool\): Promise<LeadAntwort\[\]>/.test(post), "K2-8: antwortenDerAnfrage (dieselben Antworten wie in der Terminbestätigung) nimmt auch „keine Anfrage“ und liefert dann nichts");
  {
    const A = (code: string, antwort: string) => ({ schluessel: code.replace(/_\d+$/, ""), frage: `${code}?`, antwort, code });
    const mitKapital = [A("vorhaben_3", "Beides"), A("kapitalrahmen_ziel_2", "100.000 $ – 250.000 $"), A("wann_starten_1", "So bald wie möglich")];
    gleich([V.leadAngebotImHonorarrechner(mitKapital), V.leadAngebotImHonorarrechner([A("vorhaben_2", "Ein Geschäft in den USA aufbauen")]), V.leadAngebotImHonorarrechner([]), V.leadAngebotImHonorarrechner(null),
      V.leadAngebotImHonorarrechner([A("vorhaben_1", "Der Weg zum Kapital"), A("kapitalrahmen_ziel_5", "ab 1 Mio. US-$")]), V.leadAngebotImHonorarrechner([...mitKapital, { schluessel: null, frage: "Ihre Lage?", antwort: "Ich habe bereits eine US-Gesellschaft", code: null }])],
    [true, false, false, false, false, false], "K2-8: mit Kapital ja · ohne Kapital, ohne Antworten (Website), ab 1 Mio. US-$ und mit bestehender US-Gesellschaft nein");
    // Was dann in der Mail steht: mit `angebot` der Weg zum Angebot, ohne der Hinweis „Ihr Honorar sehen Sie vorab …“ — beides mit dem Link.
    const text = (angebot: boolean) => V.globalInfoMail({ firma: "Beispiel Handel GmbH", agentName: "Max Muster", art: "erreicht", land: "DE", lead: { link: "https://fiaon.com/g/AbCdEfGh23", gespraechMit: "Erika Beispiel aus unserem Team", angebot } }).text;
    ok(text(true).includes("Ihre persönliche Prüfung starten Sie auf fiaon.com im Honorarrechner.") && !text(false).includes("Ihre persönliche Prüfung starten Sie")
      && text(false).includes(`Ihr Honorar sehen Sie vorab im Honorarrechner auf fiaon.com, bevor Sie sich festlegen:\n${V.honorarrechnerUrl("de")}`),
      "K2-8: ohne passende Antworten bleibt „Ihr Honorar sehen Sie vorab im Honorarrechner …“ — den Weg legt die Gesprächsperson fest");
  }

  // K2-16 — die Fassung klein unter dem Knopf „Info-Mail senden“, bevor die Mail draußen ist.
  ok(/import \{[^}]*\binfoMailHinweis\b[^}]*\bINFO_MAIL_AT_KALT\b[^}]*\} from "@shared\/fiaon-global-vertrieb"/.test(seite), "K2-16 Cockpit: Import infoMailHinweis und INFO_MAIL_AT_KALT");
  ok(/const letzterAnruf = \(verlauf \?\? \[\]\)\.find\(\(v: any\) => v\?\.art === "anruf"\);/.test(seite)
    && /const mailHinweis = aktiv \? infoMailHinweis\(\{ land: kartenLand\(aktiv, lead\), lead: karteIstLead\(aktiv, lead\), erreicht: infoMailNachJa\(letzterAnruf\?\.ergebnis\) \}\) : null;/.test(seite),
    "K2-16 Cockpit: dieselbe Reihenfolge wie die Route — Land der Anfrage, sonst Vorwahl und Mail-Endung (kartenLand), Lead oder nicht (karteIstLead), der letzte Anruf im Verlauf");
  // Runde 4 (Gegenprüfung 3, Fund 3): Für die Österreich-Sperre heißt „erreicht“ in Route UND Cockpit sein Ja (infoMailNachJa);
  // der Einstieg der Mail („danke für das Gespräch eben“) richtet sich weiter nach jedem „Erreicht — …“ (infoMailUrteil, unverändert).
  // Runde 5: die Route gibt das Ergebnis an infoMailAtSperre (die rechnet infoMailNachJa — Verhalten oben mit Fällen geprüft).
  ok(/infoMailAtSperre\(\{ land, anfrageLead: urteil\.lead, selbstGemeldet: karteSelbstGemeldet\(firma\), ergebnis: letzter\?\.ergebnis \}\)/.test(mail) && /erreicht: infoMailNachJa\(letzterAnruf\?\.ergebnis\)/.test(seite)
    && /const art: InfoMailUrteil\["art"\] = letztesErgebnis && \/\^erreicht_\/\.test\(letztesErgebnis\) \? "erreicht"/.test(post),
    "K2-16 (Runde 4): „erreicht“ heißt für die Sperre im Cockpit dasselbe wie in der Route — sein Ja (infoMailNachJa)");
  ok(/const karteIstLead = \(f: any, l: LeadStand \| null\): boolean => !!l \|\| karteSelbstGemeldet\(f\);/.test(seite),
    "Cockpit: Lead = Stand-Leiste oder selbst gemeldet — Runde 5: über karteSelbstGemeldet, dieselbe Funktion wie die Route");
  // Runde 4 (Gegenprüfung 3, Fund 4): der Hinweis AUF der Karte, über der Nummer — auch ohne E-Mail.
  ok(/const atKaltHinweis = aktiv \? kaltakquiseAtHinweis\(\{ land: kartenLand\(aktiv, lead\), lead: karteIstLead\(aktiv, lead\) \}\) : false;/.test(seite)
    && seite.includes('{atKaltHinweis && <p className="fk-pflicht fk-at-kalt" role="note" data-fiaon="firmen-at-kalt"><b>{KALTAKQUISE_AT_KARTE}</b>{atQuelleDerKarte(aktiv.telefon, aktiv.email) ? ` Erkannt an der ${atQuelleDerKarte(aktiv.telefon, aktiv.email)}.` : ""}</p>}')
    && seite.indexOf("{atKaltHinweis && <p") < seite.indexOf('<div className="fk-kontakt">') && seite.indexOf("{atKaltHinweis && <p") > seite.indexOf('<div className="fk-stand"'),
    "Runde 4 Cockpit: „Österreich: keine Kaltakquise …“ steht auf der Karte über der Nummer — ohne Bedingung an die E-Mail");
  gleich(V.KALTAKQUISE_AT_KARTE, "Österreich: keine Kaltakquise — nur anrufen, wenn die Firma sich selbst gemeldet hat.", "Runde 4: der Satz auf der Karte");
  // Runde 5 (Gegenprüfung 4, Kundensicht-Fund 9): der Grund steht dabei (Vorwahl oder Mail-Endung), und der Hinweis steht in Warnfarbe.
  gleich([V.atQuelleDerKarte("+43 660 0000000", "x@firma.de"), V.atQuelleDerKarte("+49 151 0000000", "office@firma.at"), V.atQuelleDerKarte("0043 1 0000", ""),
    V.atQuelleDerKarte("+49 151 0000000", "x@firma.de"), V.atQuelleDerKarte(null, null)], ["Vorwahl", "Mail-Endung", "Vorwahl", null, null],
    "Runde 5 · atQuelleDerKarte: woran die Karte Österreich erkennt");
  ok(/\.fk-at-kalt \{[^}]*color: #fde68a;/.test(lies("client/src/styles/office-firmen.css")), "Runde 5: der Hinweis steht in Warnfarbe (wie „wartet“)");
  const nachLeiste = seite.split('<div className="fk-aktionen">')[1]?.split("</div>")[1] ?? "";
  ok(/^\s*(?:\{\}\s*)?\{aktiv\.email && mailHinweis && <p className="fk-pflicht fk-mail-fassung" role="note"><b>Info-Mail:<\/b> \{mailHinweis\.text\}<\/p>\}/.test(nachLeiste),
    "K2-16 Cockpit: die Zeile steht direkt unter der Aktionsleiste mit „Info-Mail senden“ (klein, im Stil der Pflicht-Zeile)", nachLeiste.slice(0, 200));
  ok(/\.fk-pflicht \{[^}]*font: 400 12px/.test(lies("client/src/styles/office-firmen.css")), "K2-16: der kleine Stil (.fk-pflicht) steht im Stylesheet — keine neue Regel nötig");
  ok(/disabled=\{laeuft === "mail" \|\| !aktiv\.email \|\| !!mailHinweis\?\.gesperrt\}/.test(seite) && /title=\{mailHinweis\?\.gesperrt \? INFO_MAIL_AT_KALT : aktiv\.email \? "Info-Mail als FIAON Global mit deinem Namen/.test(seite),
    "K2-1 Cockpit: der Knopf „Info-Mail senden“ ist aus, wenn die Mail eine Kaltakquise-Mail nach Österreich wäre (Titel: der Satz der Route)");
  gleich(V.infoMailHinweis({ land: "AT", lead: false, erreicht: false }), { text: "Nach Österreich geht keine Kaltakquise-Mail.", gesperrt: true }, "K2-1/K2-16: darunter steht dann „Nach Österreich geht keine Kaltakquise-Mail.“");
  gleich(V.infoMailHinweis({ land: null, lead: false, erreicht: true }), { text: "Für diese Karte gilt die vorsichtige Fassung ohne Beträge (Land unklar).", gesperrt: false }, "K2-16 (Runde 4): unklares Land → „… (Land unklar).“ — ohne „erst fragen“, die Karte hat kein Feld für die Antwort");
  ok((["DE", "CH", "AT", "ANDERES"] as const).every((land) => V.infoMailHinweis({ land, lead: true, erreicht: false }).text === `Für diese Karte gilt die ${V.INFO_MAIL_FASSUNG_WORT[land]}.`),
    "K2-16: sonst das Wort der Fassung — dasselbe, das die Meldung nach dem Senden und der Verlauf nennen (INFO_MAIL_FASSUNG_WORT)");
  // Was die Zeile ankündigt, baut die Route auch: dieselbe Funktion infoMailFassung(land) auf demselben Land.
  ok(/const fassung = infoMailFassung\(land\);/.test(mail) && /INFO_MAIL_FASSUNG_WORT\[fassung\]/.test(mail), "K2-16: Route und Zeile nehmen dieselbe Fassung (infoMailFassung auf dem Land der Route)");

  // T2-8/K2-16 — das Land einer Anfrage genau wie die Lead-Lage; exportiert für die Termin-Mails (pruef-lead-mails A24 prüft die Aufrufer).
  const anfrageLandQ = routeRoh.split("export async function anfrageLand(")[1]?.split("\n}\n")[0] ?? "";
  const gespraechLandQ = routeRoh.split("export async function gespraechLand(")[1]?.split("\n}\n")[0] ?? "";
  ok(anfrageLandQ.length > 50 && /^anfrageId: number\): Promise<SatzLand \| null>/.test(anfrageLandQ) && /return a \? landWieLeadLage\(a\) : null;/.test(anfrageLandQ),
    "T2-8 Route: anfrageLand ist exportiert und rechnet mit landWieLeadLage (Spalte → Vorwahl → Mail-Endung wie die Lead-Lage)");
  ok(/SELECT anfrage_id FROM fiaon_lead_gespraech WHERE termin_id = \$\{terminId\} AND anfrage_id IS NOT NULL/.test(gespraechLandQ) && /return await anfrageLand\(Number\(g\.anfrage_id\)\);/.test(gespraechLandQ)
    && /return landWieLeadLage\(\{ telefon: kontakt\?\.telefon, email: kontakt\?\.email \}\);/.test(gespraechLandQ),
    "T2-8 Route: gespraechLand — die Anfrage am Termin, sonst Vorwahl und Mail-Endung des Kontakts");
  ok(!/INSERT|UPDATE|DELETE|CREATE TABLE|ALTER TABLE|ensureFirmen|leadPostSchema/.test(anfrageLandQ + gespraechLandQ), "T2-8 Route: beide nur Lesen, ohne Tabellen-Anweisung (die Buchung wartet auf nichts Neues)");
  gleich([V.landWieLeadLage({ land: "AT", telefon: "+49 151 00000001", email: "erika@beispiel-handel.example" }), V.landWieLeadLage({ land: null, telefon: "+41 79 000 00 01", email: null }),
    V.landWieLeadLage({ telefon: "030 1234567", email: "info@beispiel.at" }), V.landWieLeadLage({ telefon: "+1 305 555 0100" }), V.landWieLeadLage({ telefon: "030 1234567", email: "info@beispiel-firma.example" })],
  ["AT", "CH", "AT", "ANDERES", null], "landWieLeadLage: die Spalte der Anfrage gewinnt (Österreich trotz deutscher Nummer), sonst Vorwahl, sonst Mail-Endung, sonst unbekannt");
}

titel("L  E-556 Runde 5 (Gegenprüfung 4): Office-Texte ohne „Justin liest/führt“, „Leistung“ statt „Paket“, Kundenmails, Startansicht");
{
  // Pflicht-Notiz im Cockpit (shared/fiaon-lead-takt.ts): wer das Erstgespräch führt, liest sie.
  const LT = await import("../shared/fiaon-lead-takt");
  const p = LT.anrufNotizPruefen({ ergebnis: "erreicht_interesse", istLead: true, text: "kurz", felder: {}, einschaetzung: "warm" } as any);
  ok(!p.ok && /wer das Erstgespräch führt, liest das vorher/.test(String(p.error)) && !/Justin liest/.test(String(p.error)), "Runde 5: Pflicht-Notiz — „wer das Erstgespräch führt, liest das vorher“ (vorher „Justin liest das vor dem Gespräch“)", String(p.error));
  // Der Auftrag „Lead anrufen“ schließt sich mit dem Gastgeber des Termins (server/lib/fiaon-lead-weg.ts).
  const lw = lies("server/lib/fiaon-lead-weg.ts");
  ok(!/Justin führt das Gespräch|hat ihn bei Justin eingetragen|Gespräch mit Justin \$\{wann\}/.test(lw.replace(/^\s*\/\/.*$/gm, "")) && /\$\{gast\} führt das Erstgespräch/.test(lw) && /FROM fiaon_termine t LEFT JOIN fiaon_agents ag ON ag\.id = t\.agent_id WHERE t\.id = \$\{ein\.terminId\}/.test(lw),
    "Runde 5: Auftragsschluss nennt den Gastgeber des Termins — kein „Justin führt das Gespräch“ mehr");
  ok(!/Paket-Idee:/.test(lw.replace(/^\s*\/\/.*$/gm, "")) && /– Passender Weg: /.test(lw), "Runde 5: Anruf-Karte und „Termin steht“ ohne „Paket-Idee“ — der passende Weg");
  // Global-Liste im Office: Spalte „Leistung“.
  const gl = lies("client/src/pages/agent/global.tsx");
  ok(/<span>Firma<\/span><span>Leistung<\/span>/.test(gl) && /placeholder="Firma, (Name, )?Ort, Referenz, Leistung …"/.test(gl) /* E-579: „Name“ dazu (Namenssuche) */ && /data-titel="Leistung"/.test(gl) && !/<span>Paket<\/span>|data-titel="Paket"/.test(gl),
    "Runde 5: Global-Liste — Spalte und Suchfeld „Leistung“ statt „Paket“");
  // Kundenmails rund um „Mein Auftrag“: die Zeile heißt „Leistung“ (englisch „Service“), nie mehr „Paket:“ / „Package:“.
  const { mailRendern } = await import("../server/mail/motor");
  const { MAKE_EVENT_REGISTRY } = await import("../server/make-events-registry");
  for (const ev of ["global_zahlung_erinnerung", "global_zugang", "global_etappe", "global_start", "global_auftrag", "global_stichtag"]) {
    const def: any = MAKE_EVENT_REGISTRY.find((e: any) => e.type === ev);
    if (!def) { ok(false, `Runde 5: Beispiel für ${ev} fehlt im Register`); continue; }
    for (const sprache of ["de", "en"] as const) {
      const m = mailRendern(ev, { ...def.example, ...(sprache === "en" ? { sprache: "en" } : {}) } as any);
      const t = String(m?.text ?? "");
      ok(!!m && !/(^|\n)\s*(Paket|Package):/m.test(t) && (sprache === "de" ? /(^|\n)\s*Leistung:/m.test(t) : /(^|\n)\s*Service:/m.test(t)),
        `Runde 5: ${ev} (${sprache}) — Zeile „${sprache === "de" ? "Leistung" : "Service"}“, kein „Paket:“/„Package:“`, t.split("\n").filter((z) => /Paket|Package|Leistung|Service/.test(z)).slice(0, 2).join(" | "));
    }
  }
  // Startansicht (E-561): Österreich auch an der Mail-Endung — wie Cockpit und Info-Mail seit Runde 4.
  // E-576 (17.12.2026), vorher → nachher: „Österreich: nur den Termin vereinbaren …“ bei Land, Vorwahl oder Mail-Endung .at → kein
  // Länder-Hinweis mehr (Österreich wie Deutschland); die Aufrufer geben Land, Telefon und Mail weiter mit (unten), gelesen wird nur
  // noch „englisch“.
  const ST = await import("../shared/fiaon-global-start");
  gleich([ST.leadAchtung({ land: "DE", telefon: "+49 151 1", email: "office@firma.at" }), ST.leadAchtung({ land: "AT", telefon: "+43 660 1", email: "x@firma.at" }), ST.leadAchtung({ land: null, telefon: "+49 151 1", email: "x@firma.de" })],
    [null, null, null], "Runde 5 / E-576: Startansicht — kein Österreich-Hinweis mehr (weder Land noch Vorwahl noch Mail-Endung .at)");
  // E-692 (31.12.2026): In der Lead-Zeile steht neben dem Hinweis auch „Kontaktweg klären“ (Liste statt einzelner Wert) — dieselben vier Angaben.
  ok(/achtung: \[?leadAchtung\(\{ land: k\.land, telefon: k\.telefon, email: k\.email, englisch: k\.englisch \}\)/.test(lies("server/lib/fiaon-global-start.ts"))
    && /leadAchtung\(\{ land: k\?\.land \?\? null, telefon, email: k\?\.email \?\? null, englisch: k\?\.englisch \}\)/.test(lies("server/lib/fiaon-global-start.ts")),
    "Runde 5: Startansicht — beide Aufrufer geben die Mail-Adresse der Karte mit");
  ok(!/from ["'][^"']*fiaon-global-vertrieb["']/.test(lies("shared/fiaon-global-start.ts")), "Runde 5: shared/fiaon-global-start.ts lädt den großen Vertriebs-Baustein nicht (die Leiste jeder Office-Seite lädt die Datei)");
}

// ═══════════════════════════════════════════════════════════════════════════
console.log(`\n${rot.length ? "✗" : "✓"} ${gut}/${gut + rot.length} Prüfungen grün.`);
if (rot.length) { console.log("ROT:"); for (const r of rot) console.log(`  · ${r}`); }
process.exit(rot.length ? 1 : 0);
