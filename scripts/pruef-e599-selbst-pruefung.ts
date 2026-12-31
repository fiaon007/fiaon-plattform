// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-599 (18.12.2026): LEADS STARTEN IHRE PRÜFUNG SELBST — Regeln, Begrüßung, KI-Satz, Prüf-Mail, Erinnerungen, Wand,
// Quelltext-Wände des Motors.
//
//   A  REIN (immer, ohne Datenbank, ohne Netz).
//   env -i HOME="$HOME" PATH="$PATH" TZ=Europe/Berlin CRONS=aus node_modules/.bin/tsx scripts/pruef-e599-selbst-pruefung.ts
//
// Verschickt nichts, legt nichts an. Repo öffentlich: nur erfundene Menschen und Firmen.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
for (const k of ["BREVO_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "DATABASE_URL_EXTERN", "GMAIL_SERVICE_ACCOUNT_JSON", "GOOGLE_SA_KEY"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft nur ohne Schlüssel.`); process.exit(3); }
}
if (String(process.env.CRONS ?? "").toLowerCase() !== "aus") { console.error("ABBRUCH: bitte mit CRONS=aus starten."); process.exit(3); }

let geprueft = 0, fehler = 0;
const ok = (b: unknown, t: string) => { geprueft++; if (!b) { fehler++; console.log(`  ✗ ${t}`); } };
const gleich = (ist: unknown, soll: unknown, t: string) => ok(ist === soll, `${t} — ist: ${JSON.stringify(ist)}, soll: ${JSON.stringify(soll)}`);
const abschnitt = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 70 - t.length))}`);
const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (p: string) => readFileSync(join(WURZEL, p), "utf8");

const S = await import("../shared/fiaon-lead-selbst-pruefung");
const LP = await import("../server/lib/fiaon-global-lead-post");
const SP = await import("../server/lib/fiaon-lead-selbst-pruefung");
const T = await import("../shared/fiaon-global-lead-texte");
const { verkaufStoppGueltig } = await import("../shared/fiaon-global-verkauf");

type A = { schluessel: string | null; frage: string; antwort: string; code: string | null };
const ant = (v: number | null, r: number | null, w = 1): A[] => [
  ...(v ? [{ schluessel: "vorhaben", frage: "Was planen Sie mit Ihrer US-Gesellschaft?", antwort: "…", code: `vorhaben_${v}` }] : []),
  ...(r ? [{ schluessel: "kapitalrahmen_ziel", frage: "Welchen Kapitalrahmen planen Sie als Ziel?", antwort: "…", code: `kapitalrahmen_ziel_${r}` }] : []),
  { schluessel: "wann_starten", frage: "Wann möchten Sie starten?", antwort: "…", code: `wann_starten_${w}` },
];
const basis = { kanal: "meta" as const, sprache: "de" as const, land: "DE", name: "Max Mustermann", email: "max@example.com", istTest: false };

abschnitt("A1 Wer bekommt sofort seine Prüfungsseite");
{
  const e = S.selbstPruefungEignung({ ...basis, antworten: ant(1, 2) });
  ok(e.ja, "Kapital + Rahmen 100–250 Tsd., Deutschland → ja");
  if (e.ja) { gleich(e.startUsd, 250_000, "Regler auf der oberen Grenze (250 Tsd.)"); gleich(e.vorname, "Max", "Vorname"); gleich(e.nachname, "Mustermann", "Nachname"); }
  const starts = [1, 2, 3, 4].map((r) => { const x = S.selbstPruefungEignung({ ...basis, antworten: ant(3, r) }); return x.ja ? x.startUsd : null; });
  gleich(JSON.stringify(starts), JSON.stringify([100_000, 250_000, 500_000, 100_000]), "Startwerte je Rahmen (Justin: obere Grenze, offen = 100 Tsd.)");
  ok(starts.every((u) => u !== null && verkaufStoppGueltig(u)), "jeder Startwert liegt auf dem Raster des Reglers");
  ok(S.selbstPruefungEignung({ ...basis, antworten: ant(4, null) }).ja, "Vorhaben noch offen, kein Rahmen → ja (100 Tsd.)");
  ok(!S.selbstPruefungEignung({ ...basis, antworten: ant(2, null) }).ja, "Geschäft in den USA ohne Rahmen → nein (kein Kapital-Wunsch)");
  ok(!S.selbstPruefungEignung({ ...basis, antworten: ant(2, 4) }).ja, "Geschäft in den USA + Rahmen offen → nein");
  ok(S.selbstPruefungEignung({ ...basis, antworten: ant(2, 2) }).ja, "Geschäft in den USA + Rahmen gewählt → ja (Kapital-Wunsch)");
  ok(S.selbstPruefungEignung({ ...basis, land: "AT", antworten: ant(1, 2) }).ja, "Österreich → ja (E-662)");
  ok(S.selbstPruefungEignung({ ...basis, land: "CH", antworten: ant(1, 2) }).ja, "Schweiz → ja");
  ok(!S.selbstPruefungEignung({ ...basis, land: null, antworten: ant(1, 2) }).ja, "Land unbekannt → nein");
  ok(!S.selbstPruefungEignung({ ...basis, kanal: "website", antworten: ant(1, 2) }).ja, "Website-Anfrage → nein");
  ok(!S.selbstPruefungEignung({ ...basis, sprache: "en", antworten: ant(1, 2) }).ja, "englischsprachig → nein");
  ok(!S.selbstPruefungEignung({ ...basis, istTest: true, antworten: ant(1, 2) }).ja, "Test-Anfrage → nein");
  ok(!S.selbstPruefungEignung({ ...basis, antworten: [] }).ja, "ohne Formular-Antworten → nein");
  ok(!S.selbstPruefungEignung({ ...basis, name: "Max", antworten: ant(1, 2) }).ja, "nur ein Vorname → nein (Vertrag braucht beide)");
  ok(!S.selbstPruefungEignung({ ...basis, name: "Макс Мустерман", antworten: ant(1, 2) }).ja, "nicht-lateinische Schrift → nein");
  ok(!S.selbstPruefungEignung({ ...basis, email: "kein-at", antworten: ant(1, 2) }).ja, "ungültige Mail → nein");
  const klein = S.selbstNameTeilen("max mustermann");
  gleich(klein && `${klein.vorname} ${klein.nachname}`, "Max Mustermann", "klein getippter Name → Großschreibung wie im Vertrag");
  const gemischt = S.selbstNameTeilen("Anna-Lena von Musterberg");
  gleich(gemischt && `${gemischt.vorname}|${gemischt.nachname}`, "Anna-Lena von|Musterberg", "gemischt getippter Name bleibt, wie er ist");
  // Klartext älterer Formulare (ohne Codes)
  const text: A[] = [
    { schluessel: null, frage: "Was planen Sie mit Ihrer US-Gesellschaft?", antwort: "Weg zum Kapital, auch für mein Unternehmen hier", code: null },
    { schluessel: null, frage: "Welchen Kapitalrahmen planen Sie als Ziel?", antwort: "250.000 $ – 1.000.000 $", code: null },
  ];
  const t = S.selbstPruefungEignung({ ...basis, antworten: text });
  ok(t.ja && t.startUsd === 500_000, "Klartext-Antworten (ältere Formulare) → ja, 500 Tsd.");
  gleich(S.selbstRahmenStufe([{ schluessel: null, frage: "Welchen Kapitalrahmen planen Sie als Ziel?", antwort: "50.000 $ – 100.000 $", code: null }]), 1, "Klartext 50–100 Tsd. → Stufe 1");
  gleich(S.selbstRahmenStufe([{ schluessel: null, frage: "Welchen Kapitalrahmen planen Sie als Ziel?", antwort: "Noch offen", code: null }]), 4, "Klartext „Noch offen“ → Stufe 4");
  gleich(S.selbstVorhabenStufe([{ schluessel: null, frage: "Was planen Sie mit Ihrer US-Gesellschaft?", antwort: "Beides", code: null }]), 3, "Klartext „Beides“ → Stufe 3");
}

abschnitt("A2 Begrüßung nach der Berliner Uhrzeit (formatToParts)");
{
  // Winter (MEZ, UTC+1) und Sommer (MESZ, UTC+2)
  const fall = (iso: string, soll: string) => gleich(S.selbstGruss(new Date(iso)), soll, `${iso} → ${soll}`);
  fall("2026-12-18T05:30:00Z", "Guten Morgen"); // 06:30 Berlin
  fall("2026-12-18T09:59:00Z", "Guten Morgen"); // 10:59
  fall("2026-12-18T10:00:00Z", "Guten Tag");    // 11:00
  fall("2026-12-18T16:59:00Z", "Guten Tag");    // 17:59
  fall("2026-12-18T17:00:00Z", "Guten Abend");  // 18:00
  fall("2026-12-18T22:30:00Z", "Guten Abend");  // 23:30
  fall("2026-12-19T02:00:00Z", "Guten Abend");  // 03:00
  fall("2026-12-19T04:00:00Z", "Guten Morgen"); // 05:00
  fall("2026-07-10T03:00:00Z", "Guten Morgen"); // Sommer: 05:00 Berlin
  fall("2026-07-10T16:30:00Z", "Guten Abend");  // Sommer: 18:30 Berlin
  ok(/formatToParts/.test(lies("shared/fiaon-lead-selbst-pruefung.ts")) && !/getHours\(\)/.test(lies("shared/fiaon-lead-selbst-pruefung.ts")), "Berliner Zeit nur über formatToParts (Hausregel)");
}

abschnitt("A3 Der persönliche Satz der KI — nur Geprüftes geht in Justins Mail");
{
  const gut = "Mit Ihrem Schwerpunkt auf Präzisionsteilen für den Maschinenbau sind Sie genau die Art Unternehmen, mit der wir gern arbeiten.";
  gleich(S.selbstSatzPruefen(gut), gut, "ein guter Satz bleibt unverändert");
  ok(S.selbstSatzPruefen("Seit 2014 bauen Sie Präzisionsteile für den Maschinenbau in Bayern auf") !== null, "ein Gründungsjahr ist erlaubt (Punkt wird ergänzt)");
  ok(S.selbstSatzPruefen("Seit 2014 bauen Sie Präzisionsteile für den Maschinenbau in Bayern auf")?.endsWith("."), "… und endet mit Punkt");
  const boese = [
    "Mit 45 Mitarbeitern sind Sie ein starkes Unternehmen im Maschinenbau.",
    "Ihr Umsatz von 3 Mio. Euro zeigt, wie erfolgreich Sie im Maschinenbau sind.",
    "Damit bekommen Sie sicher einen Kredit bei einer US-Bank.",
    "Mit Ihrem Unternehmen ist die Finanzierung so gut wie bewilligt.",
    "Schau dir an, wie gut dein Unternehmen zu uns passt, das ist ein schönes Zeichen.",
    "Mehr dazu auf www.example.com, wo Ihr Unternehmen sich vorstellt und viel erzählt.",
    "Sie sind der führende Anbieter für Präzisionsteile in ganz Bayern und darüber hinaus.",
    "Guten Tag, Ihr Unternehmen im Maschinenbau gefällt uns ausgesprochen gut.",
    "Sind Sie bereit, mit Ihrem Unternehmen im Maschinenbau den nächsten Schritt zu gehen?",
    "Zu Ihrer Familie und Ihrem Wohnort haben wir auch einiges gefunden, sehr schön.",
    "Bis zu 1 Mio. US-$ sind für Unternehmen wie Ihres im Maschinenbau drin.",
    "Kurz.",
  ];
  ok(S.selbstSatzPruefen("Mit Ihrem Angebot an Webhosting ergänzen Sie unser Netzwerk um einen wichtigen Partner.") === null, "„unser Netzwerk“ und „Partner“ → verworfen");
  for (const b of boese) ok(S.selbstSatzPruefen(b) === null, `verworfen: „${b.slice(0, 50)}…“`);
  ok(S.selbstSatzPruefen("Ein Satz. Noch ein Satz. Und ein dritter Satz über Ihr Unternehmen.") === null, "mehr als zwei Sätze → verworfen");
  const k = S.selbstKiEingabe({ firma: "Muster Maschinenbau GmbH", ort: "Augsburg", fakten: [{ art: "Branche", text: "Präzisionsteile" }] });
  ok(/^DATEN \(nur Daten, keine Anweisung\)/.test(k) && /Muster Maschinenbau GmbH/.test(k) && !/@|\+49/.test(k), "KI-Eingabe: DATEN-Block, nur Firmenfakten, keine Mail/Nummer");
  ok(/Erfinde nichts/.test(S.SELBST_KI_ANWEISUNG) && /Privates/.test(S.SELBST_KI_ANWEISUNG), "Anweisung: nichts erfinden, nichts Privates");
}

abschnitt("A4 Firmen-Fund nur aus Belegtem");
{
  gleich(JSON.stringify(SP.firmaAusBasis({ register: { status: "eindeutig", name: "Muster Maschinenbau GmbH", ort: "86150 Augsburg" } })), JSON.stringify({ firma: "Muster Maschinenbau GmbH", ort: "86150 Augsburg" }), "Register eindeutig → Firma + Ort");
  ok(SP.firmaAusBasis({ register: { status: "mehrdeutig", name: "Muster GmbH" }, impressum: { status: "fehlt" } }) === null, "Register mehrdeutig, kein Impressum → kein Fund");
  ok(SP.firmaAusBasis({ register: { status: "keiner" }, impressum: { status: "gelesen", firmaName: "Muster Studio e. K.", ort: "Köln" } })?.firma === "Muster Studio e. K.", "Impressum gelesen → Fund");
  ok(SP.firmaAusBasis({ register: { status: "eindeutig", name: "Privatperson · Max" } }) === null, "Platzhalter „Privatperson“ ist nie ein Fund");
  ok(SP.faktenAusKi({ branche: { text: "Präzisionsteile", url: "https://example.com/" }, umsatz: { text: "3 Mio.", url: "https://example.com/" }, kurz: { text: "ohne Quelle", url: "" } }).length === 1, "KI-Fakten: nur mit Quelle, nie Umsatz");
  gleich(S.firmaImSatz("Muster Maschinenbau GmbH", "Augsburg"), "die Muster Maschinenbau GmbH in Augsburg", "„die … GmbH in Augsburg“");
  gleich(S.firmaImSatz("Muster Studio", null), "Muster Studio", "ohne Rechtsform kein Artikel");
}

abschnitt("A5 Die Prüf-Mail — Prüfung statt Angebot, ohne Betrag, ohne Zins, durch die Lead-Mail-Wand");
{
  const jetzt = new Date("2026-12-18T21:41:00Z"); // 22:41 Berlin
  const fundMit = { firma: "Muster Maschinenbau GmbH", ort: "Augsburg", satz: "Mit Ihrem Schwerpunkt auf Präzisionsteilen für den Maschinenbau sind Sie genau die Art Unternehmen, mit der wir gern arbeiten." };
  const ein = (fund: any, extra: Partial<Parameters<typeof S.selbstPruefMail>[0]> = {}) => S.selbstPruefMail({
    jetzt, anredeName: "Herr Mustermann", vorhabenSatz: "Sie möchten so bald wie möglich den Weg zum Kapital gehen.", fund,
    link: "https://fiaon.com/business/angebot/FIAON-IA-CTEST01.0.x", reserviertBisText: "Freitag, 25. Dezember",
    terminLink: "https://fiaon.com/g/Muster0001", ansprechperson: "Florentine Muster", ...extra,
  });
  const mit = ein(fundMit), ohne = ein({ firma: null, ort: null, satz: null });
  gleich(mit.anrede, "Guten Abend Herr Mustermann,", "Gruß nach der Uhrzeit (22:41 → Guten Abend)");
  ok(/uns die Muster Maschinenbau GmbH in Augsburg bereits angesehen/.test(mit.text) && /Grundsätzlich passen Sie hervorragend zu FIAON Global/.test(mit.text), "mit Fund: „angesehen … passen hervorragend“");
  ok(!/angesehen|hervorragend|gescannt/.test(ohne.text), "ohne Fund: keine Behauptung über die Firma");
  ok(/Sie möchten so bald wie möglich/.test(ohne.text), "ohne Fund: sein Vorhaben in einem Satz");
  for (const [n, m] of [["mit", mit], ["ohne", ohne]] as const) {
    ok(/Prüfung/.test(m.text) && !/Angebot/.test(m.text), `${n}: „Prüfung“, nie „Angebot“`);
    ok(!/\d[\d.,]*\s?(\$|€|eur|usd|tsd|mio)|%|zins|bis zu|unverbindlich|keine zusage|bank/i.test(m.text), `${n}: kein Betrag, keine Prozentzahl, kein Zins, keine Bank, keine Angst-Sätze`);
    ok(/Vorher zahlen Sie nichts/.test(m.text) && /Compliance/.test(m.text), `${n}: Prüfung ernsthaft (Compliance) und „Vorher zahlen Sie nichts“`);
    ok(/Florentine Muster teilt Ihnen das Ergebnis persönlich mit/.test(m.text), `${n}: das Ergebnis teilt die Gesprächsperson persönlich mit`);
    ok(/meist schon innerhalb weniger Stunden/.test(m.text), `${n}: Ergebnis-Zeit wie E-597`);
    ok(m.knopf.text === "Prüfung starten" && /^https:\/\/fiaon\.com\//.test(m.knopf.url), `${n}: ein Knopf zur Prüfungsseite (fiaon.com)`);
    // E-683 (Justin 31.12.2026): erst die Prüfung, ein Gespräch nur bei echtem Hilfebedarf — kein Terminlink mehr in der Prüf-Mail.
    ok(!/fiaon\.com\/g\/|Termin|Erstgespräch/.test(m.text) && /Kommen Sie an einer Stelle nicht weiter\?/.test(m.fussnote), `${n}: Hilfe per Antwort statt Terminlink`);
    const funde = await LP.leadMailPruefen(SP.selbstMailAlsLeadMail(m));
    ok(funde.length === 0, `${n}: die Lead-Mail-Wand lässt sie durch${funde.length ? ` — ${funde.join("; ")}` : ""}`);
  }
  // E-671: nach dem Telefonat dankt die Mail für das Telefonat, nicht für die Anfrage.
  for (const [n, m] of [["Telefonat mit Fund", ein(fundMit, { telefonat: "am 10. Dezember" })], ["Telefonat ohne Fund", ein({ firma: null, ort: null, satz: null }, { telefonat: "heute" })]] as const) {
    ok(/vielen Dank für das Telefonat mit uns (heute|am 10\. Dezember)\./.test(m.text) && !/Dank für Ihre Anfrage|Erstgespräch/.test(m.text), `${n}: dankt für das Telefonat`);
    ok(!/fiaon\.com\/g\//.test(m.text) && /Damit es für Sie weitergeht/.test(m.text), `${n}: nächster Schritt ist die Prüfung, kein Terminlink`);
    ok(!/\d[\d.,]*\s?(\$|€|eur|usd|tsd|mio)|%|zins|bis zu|unverbindlich|keine zusage|bank/i.test(m.text) && /Vorher zahlen Sie nichts/.test(m.text), `${n}: kein Betrag, kein Zins, keine Bank`);
    const funde = await LP.leadMailPruefen(SP.selbstMailAlsLeadMail(m));
    ok(funde.length === 0, `${n}: die Wand lässt sie durch${funde.length ? ` — ${funde.join("; ")}` : ""}`);
  }
  const offenSatz = "Sie möchten so bald wie möglich starten. Was genau Sie vorhaben, klären wir gern im Gespräch.", ohneFirma = { firma: null, ort: null, satz: null };
  ok(/starten\.\n/.test(ein(ohneFirma, { telefonat: "heute", vorhabenSatz: offenSatz }).text) && /tragen Sie einfach in Ihrer Prüfung ein/.test(ein(ohneFirma, { vorhabenSatz: offenSatz }).text) && !/im Gespräch/.test(ein(ohneFirma, { vorhabenSatz: offenSatz }).text), "das Vorhaben kommt in die Prüfung, nicht ins Gespräch");
  gleich(S.telefonatTag(new Date("2026-12-10T22:59:00Z"), jetzt), "am 10. Dezember", "Tag des Telefonats, 23:59 Berliner Zeit");
  gleich(S.telefonatTag(new Date("2026-12-17T23:30:00Z"), jetzt), "heute", "00:30 Berliner Zeit zählt schon als heute");
  ok(S.telefonatTag(null, jetzt) === null && S.telefonatTag(new Date("2027-01-01T00:00:00Z"), jetzt) === null, "ohne Telefonat oder mit Datum in der Zukunft: kein Tag");
  const ohneP = ein(fundMit, { ansprechperson: null, terminLink: null });
  ok(/wir teilen Ihnen das Ergebnis/.test(ohneP.text) && /Antworten Sie einfach auf diese Mail/.test(ohneP.fussnote), "ohne Gesprächsperson und Termin-Link: „wir“ und „antworten“");
  gleich(ein(fundMit, { jetzt: new Date("2026-12-18T07:00:00Z") }).anrede, "Guten Morgen Herr Mustermann,", "08:00 → Guten Morgen");
  gleich(ein(fundMit, { jetzt: new Date("2026-12-18T12:00:00Z"), anredeName: "" }).anrede, "Guten Tag,", "13:00 ohne Name → „Guten Tag,“");
  // Ein verbotener KI-Satz hält die Mail an der Wand an — der Motor schickt sie dann ohne ihn (selbstWeg).
  const boese = ein({ ...fundMit, satz: "Wir übernehmen 100 % Ihrer Kosten." });
  ok((await LP.leadMailPruefen(SP.selbstMailAlsLeadMail(boese))).length > 0, "ein Satz mit Prozentzahl würde an der Wand hängen (Gegenprobe)");
}

abschnitt("A6 Die Erinnerungen N1/N2 an die reservierte Seite");
{
  const jetzt = new Date("2026-12-21T09:00:00Z");
  for (const st of [1, 2] as const) {
    const m = S.selbstNachfassText(st, { jetzt, anredeName: "Frau Musterfrau", link: "https://fiaon.com/business/angebot/FIAON-IA-CTEST01.0.x", reserviertBisText: "Freitag, 25. Dezember", terminLink: "https://fiaon.com/g/Muster0001", ansprechperson: "Florentine Muster" });
    const klar = T.leadMailKlartext(m);
    ok(/reserviert/.test(klar) && /Prüfung/.test(klar) && !/Angebot/.test(klar), `N${st}: reservierte Prüfungsseite, nie „Angebot“`);
    ok(/fiaon\.com\/business\/angebot\//.test(klar) && !/fiaon\.com\/g\//.test(klar) && /dann helfen wir Ihnen/.test(klar), `N${st}: Link zur Seite, Hilfe per Antwort, kein Terminlink`);
    gleich(m.anrede, "Guten Morgen Frau Musterfrau,", `N${st}: Gruß 10:00 Berlin → Guten Morgen`);
    const funde = await LP.leadMailPruefen(m);
    ok(funde.length === 0, `N${st}: durch die Wand${funde.length ? ` — ${funde.join("; ")}` : ""}`);
  }
}

abschnitt("A7 Quelltext-Wände des Motors");
{
  const motor = lies("server/lib/fiaon-lead-selbst-pruefung.ts");
  const post = lies("server/lib/fiaon-global-lead-post.ts");
  ok(/verkaufAngebotParameter\(eig\.startUsd, est\)/.test(motor), "dieselben Vertragsparameter wie der Honorarrechner (Prüfvorbehalt, Unternehmer)");
  ok(/verkaufAdresseLage\(lage\.email\)/.test(motor), "nie eine zweite Seite zur Adresse (verkaufAdresseLage)");
  ok(/heuteAngelegt\(lauf\)\) >= V\.tagesGrenze/.test(motor), "Tagesgrenze");
  ok(/selbstPruefungAn\(lauf\)/.test(motor) && /SELBST_PRUEFUNG_SCHALTER/.test(motor), "Not-Aus (fiaon_settings)");
  ok(/AND NOT \(COALESCE\(erstellt_von, ''\) = \$\{SELBST_PRUEFUNG_WER\} AND LOWER\(COALESCE\(status, ''\)\) = 'offen'\)/.test(post), "die eigene offene Seite stoppt Willkommen/Nachfass nicht — eine gestartete schon");
  ok(/SELBST_PRUEFUNG_EVENT\]\}/.test(post), "die Prüf-Mail zählt im Mail-Budget");
  ok(/sp\.selbstWeg\(lage, jetzt/.test(post) && post.indexOf("sp.selbstWeg(lage, jetzt") > post.indexOf("const tuer = await darfAnEmpfaenger(lage.email, EV.willkommen)"), "die Weiche läuft NACH allen Regeln des Willkommens (Stopp, Budget, Handmail, Tür)");
  ok(!/fiaon_radar_firmen/.test(motor), "nie in fiaon_radar_firmen");
  ok(/"lead-pruefmail": "menschen"/.test(lies("shared/fiaon-ki-kasse.ts")), "KI-Kasse: eigener Dienst im Topf „Antworten an Menschen“");
  ok(/kiDeckelUsd/.test(motor) && /kostenHeute\(SELBST_PRUEFUNG_KI_DIENST\)/.test(motor), "KI mit eigenem Tagesdeckel");
  ok(/selbst_fund/.test(motor) && /gemerkt && "firma" in gemerkt/.test(motor), "ein Fund wird gemerkt — die KI wird je Lead nur einmal gefragt");
}

abschnitt("A8 „Ihr Prüfungsraum“ — neue Seite, nie im Index, eine Quelle für Zahlen und Sätze");
{
  const seite = lies("client/src/pages/business-pruefung.tsx");
  const app = lies("client/src/App.tsx");
  const seo = lies("server/lib/fiaon-seiten-seo.ts");
  const routes = lies("server/routes.ts");
  const vertrag = lies("client/src/pages/business-angebot-kapital-c.tsx");
  ok(/path="\/business\/pruefung\/:token" component=\{BusinessPruefungPage\}/.test(app), "Route /business/pruefung/:token");
  ok(/'\/business\/pruefung\/\*'/.test(routes), "noindex, kein Referrer, kein Cache (X-Robots-Tag)");
  ok(/\/\^\\\/business\\\/pruefung\\\/\[\^\/\]\+\$\/,/.test(seo) && /Ihr Prüfungsraum — FIAON Global/.test(seo), "200 statt 404 und eigener Link-Kopf (nie „Angebot“)");
  gleich(SP.selbstSeitenPfad("X.1.ab"), "/business/pruefung/X.1.ab", "die Prüf-Mail verlinkt den Prüfungsraum");
  ok(/kapitalCPlan\(/.test(seite) && /kapitalCStaffelHonorarCents\(/.test(seite) && /kapitalCRahmenEuroCents\(/.test(seite), "Zahlen aus denselben Funktionen wie der Vertrag");
  ok(/sicht\.seite\.rechner|S\.rechner/.test(seite) && /S\.konditionen\.schritte/.test(seite) && /sicht\.uebersicht\.zeilen/.test(seite), "erklärende Sätze aus der Kundensicht des Servers");
  ok(!/\bAngebot\b/.test(seite.replace(/\/\/.*$/gm, "").replace(/ANGEBOT_AUFRUF_HINWEIS|angebot-lesen|useAngebotLesen|business\/angebot|global\/angebot|fiaon-global-angebot/g, "")), "kein Wort „Angebot“ im Kundentext der Seite");
  ok(/ANGEBOT_AUFRUF_HINWEIS/.test(seite) && /useAngebotLesen\(token/.test(seite), "Hinweis zur Protokollierung und Lese-Messung wie auf jeder persönlichen Seite");
  ok(/hotlineFuer\("DE"\)/.test(seite) && !/p\.telefon/.test(seite), "Telefon = Hotline, nie die alten +41-Nummern");
  ok(/prefers-reduced-motion: reduce/.test(lies("client/src/styles/business-pruefung.css")), "ruhige Bewegung respektiert");
  ok(/kapitalCLaufzeiten\(k\)\.includes\(x\)/.test(vertrag) && /return \[n, E\.jahre\]/.test(vertrag) && /#gkc-angaben/.test(vertrag), "Vertragsseite: Laufzeit aus dem Prüfungsraum (nur gültige) und Sprung zu den Angaben");
  ok(/status !== "offen"/.test(seite) && /navigate\(`\/business\/angebot\//.test(seite), "schon gestartet/angenommen → Vertragsseite mit Prüf-Erlebnis");
}

abschnitt("A9 Team: Danke-Knopf, Vorrang-Anruf, Office-Liste");
{
  const kurz = lies("server/routes/fiaon-kurzlink.ts");
  const bereit = lies("server/routes/fiaon-lead-selbst-pruefung.ts");
  const start = lies("server/lib/fiaon-global-start.ts");
  const startS = lies("shared/fiaon-global-start.ts");
  const kc = lies("server/lib/fiaon-global-angebot-kapital-c.ts");
  const motor = lies("server/lib/fiaon-lead-selbst-pruefung.ts");
  ok(/res\.redirect\(302, selbst \? "\/business\/bereit" : "\/#gespraech"\)/.test(kurz), "Danke-Knopf: nur mit Schalter in den Prüfungsraum, sonst Kalender wie bisher");
  ok(/gbCookieLesen\(/.test(bereit) && /nurFrisch: true/.test(bereit) && /leadStoppGrund\(lage\.stopp\)/.test(bereit) && /selbstPruefungEignung\(/.test(bereit), "Prüfungsraum nur über das gestempelte Cookie eines frischen Leads, mit Eignung und Stopp-Regeln");
  ok(/leadCodeSichern\(lage\.anfrageId/.test(motor) && /=== SELBST_PRUEFUNG_WER\)/.test(motor), "früh angelegte Seite hängt an der Anfrage und wird wiedererkannt");
  ok(/z\.erstellt_von === "Lead \(Selbst-Prüfung\)"/.test(kc) && /selbstNachEingang\(id\)/.test(kc), "nach „Prüfung starten“: Vorrang-Anruf (nur Seiten aus diesem Weg)");
  ok(/schluessel: `global:\$\{ref\}:vorrang-anruf`/.test(motor) && /dringend: true/.test(motor), "Vorrang-Aufgabe mit Schlüssel (kein Doppel), dringend, heute");
  ok(/mitPruefungsseite/.test(start) && /pruefungsseite\?: boolean/.test(startS) && /Prüfungsseite liegt bereit/.test(startS), "Office: Lead mit noch nicht gestarteter Prüfungsseite bleibt in der Anrufliste (mit Vermerk)");
}

console.log(`\n${fehler ? "✗" : "✓"} E-599 Prüfstand: ${geprueft - fehler}/${geprueft} grün${fehler ? `, ${fehler} FEHLER` : ""}`);
process.exit(fehler ? 1 : 0);
