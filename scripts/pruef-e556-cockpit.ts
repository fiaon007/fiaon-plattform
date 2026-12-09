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
const TITEL_RECHNER = "Für Kunden aus Deutschland und der Schweiz mit Kapital: Rahmen wählen, Honorar sehen, Angebot anfordern.";
ok((seite.match(new RegExp(`title="${TITEL_RECHNER.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`, "g")) ?? []).length === 2, "Titel am Honorarrechner-Knopf (Leiste und Box) wie im Bauplan");
const kopieren = seite.split("const honorarrechnerKopieren = async () => {")[1]?.split("\n  };\n")[0] ?? "";
ok(/const link = honorarrechnerUrl\(lead\?\.englisch \? "en" : "de"\);/.test(kopieren) && /navigator\.clipboard\.writeText\(link\)/.test(kopieren), "kopiert honorarrechnerUrl(lead?.englisch ? \"en\" : \"de\")");
ok((seite.match(/onClick=\{\(\) => void honorarrechnerKopieren\(\)\}/g) ?? []).length === 2, "beide Honorarrechner-Knöpfe rufen dieselbe Funktion");
ok(/"Termin bei Justin eintragen"/.test(seite) && /KI-Vorbereitung/.test(seite), "„Termin bei Justin eintragen“ (Name bleibt) und „KI-Vorbereitung“ sind da");
gleich(V.honorarrechnerUrl("de"), "https://fiaon.com/business/start", "honorarrechnerUrl(\"de\") — Pfad aus globalStartPfad() (Runde 2, T10; vorher verkaufPfad())");
gleich(V.honorarrechnerUrl("en"), "https://fiaon.com/en/business/start", "honorarrechnerUrl(\"en\")");
ok(V.GLOBAL_ANGEBOT_OEFFNEN.length >= 5 && V.GLOBAL_ANGEBOT_OEFFNEN[0].kunde === false && V.GLOBAL_ANGEBOT_OEFFNEN.some((s) => s.kunde), "GLOBAL_ANGEBOT_OEFFNEN: erst die Anweisung (nur DE/CH mit Kapital), dann Kundensätze");
{
  // Der Länder-Hinweis in der Box: dieselbe Regel wie die Info-Mail (infoMailLand).
  const hinweis = seite.split("const angebotLandHinweis = ")[1]?.split(";\n")[0] ?? "";
  ok(/land === "AT"/.test(hinweis) && /land === "ANDERES"/.test(hinweis) && /land === null/.test(hinweis) && /persönliche Weg|persönlicher Weg/.test(hinweis), "Länder-Hinweis: Österreich und andere Länder → persönlicher Weg, unbekannt → erst fragen");
  // Runde 2 (Fund T7): bei einem Lead zuerst das Land seiner Anfrage (lead.land vom Server), sonst Vorwahl und Mail-Endung.
  ok(/const angebotHinweis = aktiv \? angebotLandHinweis\(kartenLand\(aktiv, lead\)\) : null;/.test(seite) && /\{angebotHinweis && <p className="fk-angebot-land"/.test(box)
    && /const kartenLand = \([^)]*\): SatzLand \| null =>\s*l\?\.land \?\? \(f \? infoMailLand\(f\.telefon, f\.email\) : null\);/.test(seite),
    "… Lead: zuerst das Land seiner Anfrage (lead.land, T7), sonst Vorwahl und Mail-Endung (infoMailLand) — oben in der Box");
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
  ok(/if \(cache\?\.notiz && !VORBEREITUNG_VERALTET\.test\(String\(cache\.notiz\)\)\)/.test(vb), "Server: Zwischenspeicher nur ausliefern, wenn er nicht veraltet ist (Muster wie E-188)");
  ok(/delete v\.paket;/.test(vb) && vb.indexOf("delete v.paket;") < vb.indexOf("INSERT INTO fiaon_firmen_log"), "Server: ein „paket“ des Modells fällt weg, bevor die Vorbereitung gespeichert wird");
  ok(/const system = globalVorbereitungSystem\(\);/.test(vb), "Server: die Anweisung kommt aus globalVorbereitungSystem()");
  const sys = V.globalVorbereitungSystem();
  ok(/"weg":"honorarrechner\|persoenlich\|miami\|ohne_kapital\|bestand/.test(sys) && !/"paket":/.test(sys), "die Anweisung verlangt „weg“, nicht „paket“ (A1)");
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
  ok(/const land = urteil\.land \?\? infoMailLand\(firma\.telefon, firma\.email\);/.test(mail), "land = urteil.land ?? infoMailLand(firma.telefon, firma.email) — Lead: zuerst das Land der Anfrage (T7)");
  ok(/const gespraechMit = istLeadFassung \? infoMailGespraechMit\(await lp\.gespraechsLageLesen\(\)\) : "";/.test(mail), "gespraechMit = infoMailGespraechMit(await gespraechsLageLesen()) — nur in der Lead-Fassung");
  ok(/globalInfoMail\(\{[\s\S]*?art: urteil\.art, land, lead: istLeadFassung \? \{ link: urteil\.link!, gespraechMit, angebot: String\(letzter\?\.ergebnis \?\? ""\) === "erreicht_antrag" \} : null,[\s\S]*?\}\)/.test(mail),
    "globalInfoMail bekommt land und lead { link, gespraechMit, angebot } — angebot nach „macht den Antrag“ (K20)");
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
  let anzahl = 0;
  for (const f of faelle) {
    const land = V.infoMailLand(f.telefon, f.email);
    for (const art of ["erreicht", "nicht_erreicht", "neutral"] as const) {
      for (const lage of [...lagen, null]) {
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
        if ((land === "DE" || land === "CH") && !text.includes(V.honorarrechnerUrl("de"))) ok(false, `Deutschland/Schweiz: der Honorarrechner steht drin: ${wo}`);
        if ((land === "AT" || land === "ANDERES" || land === null) && text.includes("business/start")) ok(false, `Österreich/anderes Land/unbekannt: kein Honorarrechner: ${wo}`);
      }
    }
  }
  // E-556 Runde 2 (Fund K20): nach „macht den Antrag“ (Art „erreicht“, angebot: true) — dieselben Wände, dazu der Weg zum Angebot
  // nur für Deutschland und die Schweiz.
  const WEG = "Ihr persönliches Angebot fordern Sie auf fiaon.com im Honorarrechner an. Ihr Honorar sehen Sie, bevor Sie sich festlegen:";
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
}

// ═══════════════════════════════════════════════════════════════════════════
titel("I  Dieselben Namen wie im Leitfaden (Teil A1) und im Rundgang (Teil B): Was sie nennen, zeigt die Seite");
{
  const KNOEPFE = ["Angebot gemeinsam öffnen", "Honorarrechner-Link kopieren", "Info-Mail senden", "Termin bei Justin eintragen", "Passender Weg", "KI-Vorbereitung"];
  const leitfaden = V.globalLeitfaden().flatMap((b) => b.s.map((s) => s.text)).join("\n");
  const rundRoh = lies("client/src/pages/agent/rundgaenge.ts");
  const rund = (rundRoh.split("export const RUNDGANG_FIRMEN: RundgangSchritt[] = [")[1]?.split("\n];\n")[0] ?? "").split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
  ok(rund.length > 500, "Rundgang „Firmenkunden“ gefunden");
  for (const name of KNOEPFE) {
    const imLeitfaden = leitfaden.includes(`„${name}“`);
    const imRundgang = rund.includes(`„${name}`);
    if (imLeitfaden || imRundgang) ok(seite.includes(name), `„${name}“ (${[imLeitfaden ? "Leitfaden" : "", imRundgang ? "Rundgang" : ""].filter(Boolean).join(" und ")}) steht auf der Seite`);
  }
  ok(["Angebot gemeinsam öffnen", "Honorarrechner-Link kopieren"].every((n) => leitfaden.includes(`„${n}“`)), "der Leitfaden nennt beide neuen Knöpfe (Block „Angebot und Abschluss“)");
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
  ok(/Die Fassung richtet sich nach dem Land \(bei einem Lead zuerst aus seiner Anfrage, sonst Vorwahl oder Mail-Endung\)/.test(seite), "K6: schon vor dem Senden sagt der Knopf, wonach sich die Fassung richtet");
  // T7 auch im Cockpit: Die Karte eines Leads trägt das Land seiner Anfrage (EINE Abfrage, nur Lesen) — Box und Kopier-Knopf nehmen es.
  const karteLead = routeRoh.split("async function leadStandFuerKarte(")[1]?.split("\n}\n")[0] ?? "";
  const anfrageLandQ = routeRoh.split("async function anfrageLand(")[1]?.split("\n}\n")[0] ?? "";
  ok(/return stand \? \{ \.\.\.stand, land: await anfrageLand\(stand\.anfrageId\) \} : stand;/.test(karteLead)
    && /SELECT land, telefon, email FROM fiaon_anfragen WHERE id = \$\{anfrageId\}/.test(anfrageLandQ) && /leadLand\(a\.land\)/.test(anfrageLandQ) && /spalte \?\? infoMailLand\(a\.telefon, a\.email\)/.test(anfrageLandQ)
    && !/INSERT|UPDATE|DELETE/.test(anfrageLandQ),
    "T7 im Cockpit: die Karte eines Leads trägt das Land seiner Anfrage (Spalte → Vorwahl → Mail-Endung, eine Abfrage, nur Lesen)");
  ok(/const land = kartenLand\(aktiv, lead\);/.test(kopieren), "T7 im Cockpit: auch „Honorarrechner-Link kopieren“ warnt nach dem Land der Anfrage");

  // T4/K21/K5 — die KI-Vorbereitung bekommt Kontakt (Lead/Kaltakquise) und Land.
  const vb = block(routeRoh, 'router.post("/agent/firmen/:id/vorbereitung"');
  ok(/const karte = await karteFuerVorbereitung\(firma\);/.test(vb) && /\$\{vorbereitungKarteZeile\(karte\)\}/.test(vb) && vb.indexOf("karteFuerVorbereitung(firma)") > vb.indexOf("VORBEREITUNG_VERALTET.test"),
    "T4/K21/K5: die KI bekommt EINE Zeile mit Kontakt und Land — erst nach dem Zwischenspeicher (der bleibt gültig)");
  const kfv = routeRoh.split("async function karteFuerVorbereitung(")[1]?.split("\n}\n")[0] ?? "";
  ok(/takt\.istBusinessLead\(firma\)/.test(kfv) && /leadLageLesen\(bl\.anfrageId\)/.test(kfv) && /leadLand\(lage\.land\)/.test(kfv) && /land \?\? infoMailLand\(firma\?\.telefon, firma\?\.email\)/.test(kfv),
    "… Lead: istBusinessLead, das Land der Anfrage (leadLageLesen → leadLand), sonst Vorwahl und Mail-Endung (infoMailLand)");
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
console.log(`\n${rot.length ? "✗" : "✓"} ${gut}/${gut + rot.length} Prüfungen grün.`);
if (rot.length) { console.log("ROT:"); for (const r of rot) console.log(`  · ${r}`); }
process.exit(rot.length ? 1 : 0);
