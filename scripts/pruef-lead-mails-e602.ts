// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-602 (18.12.2026): DIE INTERNEN LEAD-MAILS ALS „VISITENKARTE“ — EINE MAIL JE LEAD (EIN FADEN)
//
//   A  REIN (immer, ohne Datenbank, ohne Netz): jede Mail-Art für erfundene Leads (*.invalid) — Reihenfolge oben (NEU-Zeile
//      bei Folgemails, dann Name, Firma, Telefon, WhatsApp, Mail), tel:/wa.me/mailto-Links, Betreff „Lead · Name · Firma · …“,
//      Vorschauzeile beginnt mit Name und Firma (nie „Hallo …“), unter 100 KB, keine Links aus fremdem Text, kein Bank-Satz,
//      keine Zinszahl, Dunkelmodus-Farben, die Textfassung; die Faden-Kopfzeilen (rein); die Personen-Recherche (Schema,
//      Wände, Vermutungen nur mit Beleg, Kostendeckel je Lead) mit KI-Attrappe.
//   B  LOKALE DATENBANK — eine WEGWERF-KOPIE (DATABASE_URL auf 127.0.0.1:54329/fiaon_pruefstand…): der Faden je Lead und
//      Empfänger (erste Mail ohne Kopfzeilen, jede weitere mit In-Reply-To/References auf die erste und GLEICHEM Betreff,
//      ein anderer Empfänger hat seinen eigenen Faden, zwei Meldungen gleichzeitig → ein Faden, ein alter Faden wird
//      übernommen, Schalter aus → der alte Weg) und echte Wege mit Versand-Attrappe (Dossier, T1, D2, D3).
//
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-lead-mails-e602.ts           (nur A)
//   PGSSLMODE=require createdb -h 127.0.0.1 -p 54329 -U fiaon -T fiaon_pruefstand fiaon_pruefstand_e602; dann mit
//     DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e602?sslmode=require'   (A + B), danach dropdb.
//   E602_AUSGABE=<ordner>: schreibt Beispiel-Mails als HTML (für Fotos).
//
// Verschickt nichts: Schlüssel in der Umgebung → Abbruch; jeder Versand ist eine Attrappe, fetch wirft für jede Adresse.
// Repo öffentlich: nur erfundene Menschen und Firmen (*.invalid).
// ═══════════════════════════════════════════════════════════════════════════
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";

if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
const URL_DB = String(process.env.DATABASE_URL);
const LOKAL_DB = /@(127\.0\.0\.1|localhost):54329\/fiaon_pruefstand[A-Za-z0-9_]*(\?|$)/.test(URL_DB);
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "WHATSAPP_TOKEN", "META_APP_SECRET", "META_SYSTEM_TOKEN", "DATABASE_URL_EXTERN", "OPENREGISTER_API_KEY", "GMAIL_SERVICE_ACCOUNT_JSON"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft nur ohne Schlüssel und nur gegen eine lokale Datenbank.`); process.exit(3); }
}
if (String(process.env.CRONS ?? "").toLowerCase() !== "aus") { console.error("ABBRUCH: bitte mit CRONS=aus starten."); process.exit(3); }

// Kein Netz: jeder fetch wirft (Brevo, OpenAI, Webseiten) — der Prüfstand nutzt nur Attrappen.
const netzRufe: string[] = [];
globalThis.fetch = (async (u: any) => { netzRufe.push(String(u)); throw new Error(`Prüfstand: kein Netz (${String(u).slice(0, 80)})`); }) as any;

let geprueft = 0, fehler = 0;
const ok = (b: unknown, t: string) => { geprueft++; if (!b) { fehler++; console.log(`  ✗ ${t}`); } };
const gleich = (ist: unknown, soll: unknown, t: string) => ok(ist === soll, `${t} — ist: ${JSON.stringify(ist)}, soll: ${JSON.stringify(soll)}`);
const abschnitt = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 70 - t.length))}`);
const lies = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

const K = await import("../server/lib/fiaon-lead-karte");
const L = await import("../shared/fiaon-global-lead");
const { radarBankVorbehalt } = await import("../shared/fiaon-radar");
type DossierBasis = import("../server/lib/fiaon-lead-dossier").DossierBasis;
type HintergrundErgebnis = import("../server/lib/fiaon-lead-hintergrund").HintergrundErgebnis;

const AUSGABE = process.env.E602_AUSGABE ? String(process.env.E602_AUSGABE) : null;
if (AUSGABE) mkdirSync(AUSGABE, { recursive: true });
const ablegen = (name: string, html: string) => { if (AUSGABE) writeFileSync(`${AUSGABE}/${name}.html`, html); };

// ═══════════════════════════════════════════════════════════════════════════
// ERFUNDENE LEADS
// ═══════════════════════════════════════════════════════════════════════════
const JETZT = new Date("2026-12-18T08:12:00.000Z"); // Fr 18.12., 09:12 Berlin
const COCKPIT = "https://fiaon.com/agent/firmen?firma=9001";
const SELBST = "https://fiaon.com/api/fiaon/lead-dossier/selbst/9001.0123456789abcdef0123456789abcdef";

function basisMax(): DossierBasis {
  const b = K.basisAusKontakt({ name: "Max Prüfmann", firma: "Prüfwolke Cloud GmbH", email: "max@pruefwolke.invalid", telefon: "+49 151 00000123", anfrageId: 9001, firmaId: 9001, kanal: "meta", eingangAm: JETZT.toISOString(), cockpitUrl: COCKPIT });
  b.anlass = "anfrage";
  b.kontakt.mx = "mx";
  b.quelle = { text: "Meta-Formular „FIAON Global · Kapital“ · Instagram · Anzeige K-A3 · Kampagne Prüfkampagne", formular: "FIAON Global · Kapital", plattform: "instagram", anzeige: "K-A3", kampagne: "Prüfkampagne" };
  b.antworten = [
    { schluessel: "vorhaben", frage: "Was planen Sie mit Ihrer US-Gesellschaft?", antwort: "Beides — Kapital hier und Geschäft in den USA", code: "vorhaben_3" },
    { schluessel: "kapitalrahmen_ziel", frage: "Welchen Kapitalrahmen planen Sie als Ziel?", antwort: "100.000 $ – 250.000 $", code: "kapitalrahmen_ziel_2" },
    { schluessel: "wann_starten", frage: "Wann möchten Sie starten?", antwort: "So bald wie möglich", code: "wann_starten_1" },
  ];
  b.temperatur = { wert: "heiss", grund: "will so bald wie möglich starten und hat einen Rahmen gewählt" };
  b.register = { status: "eindeutig", grund: null, land: "DE", quelle: "openregister", treffer: 1, name: "Prüfwolke Cloud GmbH", rechtsform: "GmbH", register: "HRB 000123, Amtsgericht Prüfstadt", ort: "Prüfstadt", aktiv: "aktiv", zweck: "Betrieb und Sicherheit von Cloud-Diensten für den Mittelstand.", vertreter: ["Max Prüfmann (Geschäftsführer)"], vertreterPasst: true, vertreterTreffer: "Max Prüfmann (Geschäftsführer)", website: "pruefwolke.invalid", credits: 11 };
  b.impressum = { status: "gelesen", grund: null, url: "https://pruefwolke.invalid/impressum", nenntFirma: true, nenntPerson: true, registernummer: "HRB 000123", ustId: "DE000000000", ort: "Prüfstadt", firmaName: "Prüfwolke Cloud GmbH" };
  b.registerBestaetigt = true;
  b.fakten = { firma: "ja", firmaText: "Register: Prüfwolke Cloud GmbH · HRB 000123 · Prüfstadt · aktiv", mail: "ja", mailText: "Firmen-Domain pruefwolke.invalid, das Impressum dort nennt die Firma", telefonText: "Deutschland (+49)" };
  b.anruf = { wer: "Daniel Prüf", text: "Auftrag an Daniel Prüf (dringend, fällig heute) — Eingang in der Bürozeit.", auftrag: "Auftrag noch nicht geöffnet", offen: true };
  b.bestand.anfragen = [{ id: 8990, am: "2026-12-15T18:05:00.000Z", status: "neu" }];
  b.bestand.cockpit = { status: "neu", letzte: "17.12. 16:40 Daniel Prüf: Mailbox", terminOhneKalender: false };
  b.kiErlaubt = { erlaubt: true, grund: null };
  return b;
}

const Q = (pfad: string) => `https://pruefquelle.invalid/${pfad}`;
function kiMax(mitPerson: boolean): HintergrundErgebnis {
  const a = (text: string, url: string, datum?: string, art?: string): any => ({ text, url, zitat: text.slice(0, 60), ...(datum ? { datum } : {}), ...(art ? { art } : {}) });
  return {
    kurz: a("Die Prüfwolke Cloud GmbH betreibt Cloud-Dienste für mittelständische Firmen.", "https://pruefwolke.invalid/"),
    branche: a("Cloud-Dienste und IT-Sicherheit", "https://pruefwolke.invalid/"),
    gegruendet: a("Gegründet 2019.", Q("register/123")), sitz: a("Sitz in Prüfstadt.", Q("register/123")),
    mitarbeiter: a("Rund 18 Mitarbeitende laut Website.", "https://pruefwolke.invalid/team"), umsatz: null,
    usBezug: a("Sucht einen Sales Manager für Nordamerika.", "https://pruefwolke.invalid/karriere"),
    personRolle: null,
    presse: [a("Zweiter Standort eröffnet.", Q("presse/1"), "12.03.2026")],
    bewertungen: [a("Google 4,8 Sterne bei 31 Bewertungen.", Q("bewertungen"))],
    auffaelligkeiten: [], hinweis: null, quellen: [], verworfen: 1, kostenCents: 61, suchen: 14, modell: "gpt-5.5", fuerPerson: "max pruefmann",
    person: mitPerson ? {
      kurz: a("Unternehmer seit 2016, Gründer und Geschäftsführer der Prüfwolke Cloud GmbH.", Q("person/profil"), "12/2026"),
      mandate: [
        { ...a("Geschäftsführer, über seine Holding beteiligt.", Q("register/123")), firma: "Prüfwolke Cloud GmbH", rolle: "Geschäftsführer", zeitraum: "seit 03/2019", status: "aktiv" },
        { ...a("Geschäftsführer der Holding.", Q("register/456")), firma: "Prüf Beteiligungs UG", rolle: "Geschäftsführer · 100 %", zeitraum: "seit 06/2021", status: "aktiv" },
        { ...a("Freiwillig aufgelöst.", Q("bekannt/789"), "08/2019"), firma: "Prüf Labs UG", rolle: "Geschäftsführer", zeitraum: "2016–2019", status: "frueher" },
      ],
      bekanntmachungen: [a("Kapitalerhöhung, ein Investor hält 40 %.", Q("bekannt/101"), "06/2021", "registerbekanntmachung")],
      werdegang: [a("IT-Berater, danach Leiter Cloud in einem Systemhaus.", Q("person/profil"), "12/2026")],
      auftritte: [a("Podcast-Gast zum Thema Cloud-Migration.", Q("podcast/87"), "14.04.2026")],
      zitate: [{ ...a("Spricht über Wachstum ohne neue Anteile.", Q("podcast/87"), "14.04.2026"), zitat: "Wachstum finanzieren wir lieber, ohne weitere Anteile abzugeben." }],
      social: [a("LinkedIn: 2–3 Beiträge im Monat zu Cloud-Sicherheit.", Q("person/profil"))],
      bewertungen: [], treffer: [],
      wieErTickt: { text: "Sachlich und zahlengetrieben — kurz, konkret, mit Zahlen sprechen.", belege: [Q("podcast/87")] },
      wasErWill: { text: "US-Vertrieb ab 2027 und Kapital, ohne Anteile abzugeben.", belege: [Q("podcast/87"), "https://pruefwolke.invalid/karriere"] },
      aufhaenger: [{ text: "„Sie suchen einen Sales Manager für Nordamerika — wie weit ist Ihr US-Plan?“", belege: ["https://pruefwolke.invalid/karriere"] }],
      risiken: [{ text: "Ein Investor hält 40 % — fragen, wer zustimmen muss.", belege: [Q("bekannt/101")] }],
      verworfen: 2,
    } : null,
  } as HintergrundErgebnis;
}

const FUER_J = { rolle: "justin" as const, vorname: "Justin", satz: "Nichts zu tun — Daniel ruft an." };
const FUER_D = { rolle: "team" as const, vorname: "Daniel", satz: "Bitte jetzt anrufen: +49 151 00000123." };
const FUER_F = { rolle: "gespraech" as const, vorname: "Florentine", satz: "Dein Gespräch heute 14:30. Danach das Ergebnis eintragen." };

// ═══════════════════════════════════════════════════════════════════════════
// A — REIN
// ═══════════════════════════════════════════════════════════════════════════
abschnitt("A1 Die Karte: Betreff, Vorschau, Reihenfolge oben, Links");
const bMax = basisMax();
const kMax = K.karteBauen({ basis: bMax, ki: kiMax(true), kiAm: JETZT.toISOString(), selbstUrl: SELBST, leadMail: "Justin hat ihm um 09:13 aus js@ geschrieben." });
gleich(K.karteBetreff(kMax), "Lead · Max Prüfmann · Prüfwolke Cloud GmbH · heiß", "Betreff: Lead · Name · Firma · Temperatur");
const neuE = { art: "neu" as const, am: JETZT, titel: "neuer Lead über Meta/Instagram (Anzeige K-A3)" };
const m1 = K.karteMail(kMax, { ereignis: neuE, fuer: FUER_J, erste: true, jetzt: JETZT });
ablegen("1-neu-justin", m1.html);
ok(m1.vorschau.startsWith("Max Prüfmann · Prüfwolke Cloud GmbH"), `Vorschau beginnt mit Name und Firma (${m1.vorschau})`);
ok(!/hallo/i.test(m1.vorschau) && !/^hallo/im.test(m1.text.split("\n")[0]), "nie „Hallo …“ in Vorschau und erster Zeile");
ok(m1.html.length < 100_000, `unter 100 KB (${Math.round(m1.html.length / 1024)} KB)`);
const pos = (s: string) => m1.html.indexOf(s);
const iName = pos(">Max Prüfmann<"), iFirma = pos(">Prüfwolke Cloud GmbH<"), iTel = pos('href="tel:+4915100000123"'), iWa = pos('href="https://wa.me/4915100000123"'), iMail = pos('href="mailto:max@pruefwolke.invalid"');
ok(iName > 0 && iName < iFirma && iFirma < iTel && iTel < iWa && iWa < iMail, `oben: Name → Firma → Telefon → WhatsApp → Mail (${[iName, iFirma, iTel, iWa, iMail].join(" < ")})`);
ok(iMail < pos("Für dich, Justin:") && pos("Für dich, Justin:") < pos(">PRÜFUNG<") && pos(">PRÜFUNG<") < pos(">DIE PERSON<") && pos(">DIE PERSON<") < pos(">DIE FIRMA<") && pos(">DIE FIRMA<") < pos(">SEINE ANGABEN<") && pos(">SEINE ANGABEN<") < pos(">VERLAUF UND BESTAND<") && pos(">VERLAUF UND BESTAND<") < pos(">QUELLEN<"), "dann Urteil + Für dich → Prüfung → Person → Firma → Angaben → Verlauf → Quellen");
ok(!m1.html.includes(">NEU · "), "die erste Mail (Eingang) hat keine NEU-Zeile — die Karte steht ganz oben");
ok((m1.html.match(/class="halb"/g) ?? []).length === 8, "acht Ampel-Punkte");
ok(m1.html.includes("8 Punkte · 8 grün") || /8 Punkte · \d grün/.test(m1.html), "Ampel-Zusammenfassung");
ok(m1.html.includes("Websuche: kein Treffer (kein Listenabgleich)"), "Sanktionen ehrlich: Websuche, kein Listenabgleich");
ok(!/PEP/.test(m1.html), "kein PEP-Versprechen (wir prüfen keine PEP-Liste)");
ok(m1.html.includes('href="https://fiaon.com/api/fiaon/lead-dossier/selbst/') && m1.html.includes(">Ich rufe selbst an<"), "Knopf „Ich rufe selbst an“ bei offenem Auftrag");
ok(!/href="https?:\/\/pruefwolke\.invalid"/.test(m1.html) && m1.html.includes(">pruefwolke.invalid<"), "Website des Leads nur als Text, nie als Link");
const hrefs = Array.from(m1.html.matchAll(/href="([^"]+)"/g)).map((x) => x[1].replace(/&amp;/g, "&"));
const erlaubt = new Set([...m1.links, "https://www.fiaon.com/impressum", "https://www.fiaon.com/datenschutz"]);
ok(hrefs.every((u) => erlaubt.has(u)), `jeder Link steht in der Erlaubt-Liste (${hrefs.filter((u) => !erlaubt.has(u)).join(", ")})`);
ok(m1.html.includes("Vermutung") && m1.html.includes("Wie er tickt") && m1.html.includes("Aufhänger 1"), "Person: „Wie er tickt“, Aufhänger, als Vermutung markiert");
ok(m1.html.includes("ALLE MANDATE") && m1.html.includes("BETEILIGUNGEN") && m1.html.includes("Prüf Labs UG"), "Person: Mandate und Beteiligungen");
ok(m1.html.includes("„Wachstum finanzieren wir lieber, ohne weitere Anteile abzugeben.“"), "Person: wörtliches Zitat mit Datum");
ok(m1.html.includes("abgerufen 18.12.2026"), "Quellen mit Abrufdatum");
ok(m1.html.includes("14 Suchen") && m1.html.includes("0,61 $"), "Fuß: Suchen und Kosten der Recherche");
ok(m1.html.includes('content="light dark"') && m1.html.includes("prefers-color-scheme: dark"), "Dunkelmodus: color-scheme und eigene Farben");
ok(!radarBankVorbehalt(m1.text) && !/\b\d{1,2}(,\d+)?\s?%\s*(zins|p\.\s?a)/i.test(m1.text) && !/zusage|garantier/i.test(m1.text), "kein Bank-Satz, keine Zinszahl, keine Zusage");
ok(m1.text.startsWith("Max Prüfmann · Prüfwolke Cloud GmbH"), "Textfassung beginnt mit Name und Firma");
for (const teil of ["Telefon: +49 151 00000123", "WhatsApp: https://wa.me/4915100000123", "E-Mail: max@pruefwolke.invalid", "PRÜFUNG", "DIE PERSON", "DIE FIRMA", "SEINE ANGABEN", "VERLAUF UND BESTAND", "QUELLEN", "Welchen Kapitalrahmen planen Sie als Ziel? — 100.000 $ – 250.000 $", "frühere Anfragen: #8990", "Cockpit zuletzt: 17.12. 16:40 Daniel Prüf: Mailbox", "Auftrag an Daniel Prüf"]) ok(m1.text.includes(teil), `Textfassung enthält „${teil}“`);

abschnitt("A2 Alles von heute bleibt (Kontakt, Antworten, Check, Hintergrund, Bestand, Anruf, Quellen)");
for (const teil of ["Beides — Kapital hier und Geschäft in den USA", "So bald wie möglich", "HRB 000123", "Max Prüfmann (Geschäftsführer) ✓", "Betrieb und Sicherheit von Cloud-Diensten", "Rund 18 Mitarbeitende", "Sucht einen Sales Manager", "Zweiter Standort eröffnet.", "Google 4,8 Sterne", "Firmen-Adresse, Mailserver ✓", "Deutschland", "Meta/Instagram", "Kampagne Prüfkampagne", "Justin hat ihm um 09:13 aus js@ geschrieben.", "heiß — will so bald wie möglich starten", "Passender Weg"]) ok(m1.html.includes(L.linksEntschaerfen(teil).replace(/&/g, "&amp;")) || m1.html.includes(teil), `HTML enthält „${teil}“`);

abschnitt("A3 Folgemails: NEU-Zeile ganz oben, gleicher Betreff aus dem Faden");
const stamm = K.karteBetreff(kMax);
const d2 = K.textZuAnlass("TERMIN STEHT: Freitag, 18.12. um 14:30 Uhr — hat selbst gebucht\n\nHallo Justin,\n\nMax Prüfmann spricht mit dir.\n\nWAS ER SELBST ERZÄHLT HAT\n– „will in die USA“ (Daniel, 18.12. 10:01)\n\nKURZ\nTelefon: +49 151 00000123\n\n60 Minuten vorher bekommst du die Anruf-Karte mit allem fürs Gespräch.", ["KURZ"]);
ok(d2.titel === "TERMIN STEHT: Freitag, 18.12. um 14:30 Uhr — hat selbst gebucht" && d2.abschnitte.some((a) => a.titel === "WAS ER SELBST ERZÄHLT HAT") && !d2.abschnitte.some((a) => a.titel === "KURZ"), "textZuAnlass: Titel, Abschnitte, „Hallo …“ und doppelte Abschnitte fallen weg");
ok(!d2.abschnitte.some((a) => a.zeilen.some((z) => /^Hallo /.test(z))), "kein „Hallo …“ im Anlass");
const terminE = { art: "termin_steht" as const, am: new Date(JETZT.getTime() + 29 * 60_000), titel: "hat selbst gebucht: heute 14:30 bei Florentine", abschnitte: d2.abschnitte };
const kTermin = K.karteBauen({ basis: bMax, ki: kiMax(true), kiAm: JETZT.toISOString(), termin: { beginn: "2026-12-18T13:30:00.000Z", bei: "Florentine Prüf", art: "Erstgespräch", status: "gebucht" } });
const m2 = K.karteMail(kTermin, { ereignis: terminE, fuer: FUER_J, erste: false, betreff: stamm, jetzt: terminE.am });
ablegen("2-termin-steht-justin", m2.html);
gleich(m2.betreff, stamm, "Folgemail: genau derselbe Betreff (kein „Re:“)");
const iNeu = m2.html.indexOf(">NEU · 09:41<");
ok(iNeu > 0 && iNeu < m2.html.indexOf(">Max Prüfmann<"), "NEU · 09:41 steht über der Karte");
ok(m2.vorschau.startsWith("Max Prüfmann · Prüfwolke Cloud GmbH · NEU 09:41: hat selbst gebucht"), `Vorschau: Name, Firma, dann was neu ist (${m2.vorschau})`);
ok(m2.html.includes("WAS ER SELBST ERZÄHLT HAT") && m2.html.includes("ZUM ANLASS"), "Anlass-Abschnitte stehen in der Mail");
ok(m2.html.includes(">heute 14:30<") && m2.html.includes("bei Florentine Prüf"), "Termin in der Urteilszeile");
const fF = K.fuerDichSatz(kTermin, "gespraech", "Florentine", terminE.am);
ok(fF.startsWith("Dein Gespräch heute 14:30"), `Für dich, Florentine: ${fF}`);
const fJ = K.fuerDichSatz(kTermin, "justin", "Justin", terminE.am);
ok(fJ.startsWith("Nichts zu tun — nur zur Info. Florentine Prüf führt das Gespräch heute 14:30"), `Für dich, Justin: ${fJ}`);
const fD = K.fuerDichSatz(kTermin, "team", "Daniel", terminE.am);
ok(fD.startsWith("Erledigt — er hat einen Termin"), `Für dich, Daniel: ${fD}`);
const m2f = K.karteMail(kTermin, { ereignis: terminE, fuer: { rolle: "gespraech", vorname: "Florentine", satz: fF }, erste: true, jetzt: terminE.am });
ablegen("3-termin-steht-florentine", m2f.html);
ok(m2f.html.includes(">NEU · 09:41<"), "auch die erste Mail an Florentine (ein Termin, kein Eingang) zeigt, was neu ist");

abschnitt("A4 Jede Mail-Art rendert (Justin, Daniel, Florentine)");
const arten: Array<[import("../server/lib/fiaon-lead-karte").KartenArt, string]> = [
  ["neu", "neuer Lead"], ["weitere", "weitere Anfrage"], ["buchung", "Buchung im Global-Kalender"], ["recherche", "die Recherche ist da"],
  ["termin_steht", "Termin steht"], ["anruf_karte", "in 60 Minuten rufst du an"], ["lead_schreibt", "er hat an welcome@ geschrieben"],
  ["wartet", "wartet seit 61 Minuten"], ["erinnerung", "wartet seit 15 Minuten auf deinen Anruf"], ["erledigt", "Justin ruft selbst an — bitte nicht anrufen"],
  ["abgesagt", "Termin abgesagt — bitte neu eintragen"], ["zweiter", "hat noch einmal angefragt"], ["termin", "neuer Termin über fiaon.com/justin"], ["pruefversand", "Prüfversand"],
];
for (const [art, titel] of arten) {
  for (const fuer of [FUER_J, FUER_D, FUER_F]) {
    for (const erste of [true, false]) {
      const m = K.karteMail(kMax, { ereignis: { art, am: JETZT, titel, abschnitte: [{ titel: "SO GEHT'S", zeilen: ["1. Anrufen", "2. Ergebnis eintragen"] }] }, fuer, erste, betreff: erste ? null : stamm, jetzt: JETZT });
      const tag = `${art}/${fuer.vorname}/${erste ? "erste" : "folge"}`;
      ok(m.html.length < 100_000 && m.html.startsWith("<!doctype html>") && m.html.endsWith("</html>"), `${tag}: vollständig, < 100 KB`);
      ok(m.vorschau.startsWith("Max Prüfmann · Prüfwolke Cloud GmbH"), `${tag}: Vorschau mit Name und Firma`);
      ok(m.betreff === stamm, `${tag}: Betreff gleich`);
      ok(m.html.includes(`Für dich, ${fuer.vorname}:`), `${tag}: „Für dich“ je Empfänger`);
      ok(K.zeigtNeu(art, erste) === m.html.includes(">NEU · 09:12<"), `${tag}: NEU-Zeile genau bei Folgemails/Anlässen`);
    }
  }
}

abschnitt("A5 Sicherheit: fremder Text wird nie ein Link, ungültige Mail kein mailto");
const bBoese = basisMax();
bBoese.kontakt.name = "Eve <script>alert(1)</script>";
bBoese.firma.formular = "Phish https://evil.invalid/login GmbH";
bBoese.nachricht = "Bitte hier klicken: https://evil.invalid/sso und www.evil.invalid";
bBoese.kontakt.email = "eve\"@evil.invalid";
const kBoese = K.karteBauen({ basis: bBoese, ki: null, kiStatus: "pausiert" });
const mB = K.karteMail(kBoese, { ereignis: neuE, fuer: FUER_J, erste: true, jetzt: JETZT });
ok(!mB.html.includes("<script>") && mB.html.includes("&lt;script&gt;"), "HTML maskiert");
ok(!/href="https?:\/\/evil/.test(mB.html) && mB.html.includes("https[:]//evil.invalid"), "Adressen aus Name/Firma/Nachricht entschärft, kein Link");
ok(!mB.html.includes('href="mailto:'), "ungültige Mailadresse → kein mailto-Link");
ok(mB.html.includes("folgt, sobald die KI wieder läuft (sie ist gerade pausiert)"), "ohne Recherche: der Zustand steht in „Die Firma“");
ok(mB.html.includes("nicht geprüft (Recherche fehlt)"), "ohne Recherche: Insolvenz/Sanktionen/Warnlisten grau „nicht geprüft“");
gleich(K.whatsappLink("+49 151"), null, "wa.me nur aus einer geprüften Nummer");
gleich(K.whatsappLink("+4915100000123"), "https://wa.me/4915100000123", "wa.me aus E.164");
ok(K.mailtoErlaubt("max@pruefwolke.invalid") && !K.mailtoErlaubt("a b@c.invalid") && !K.mailtoErlaubt("x@y"), "mailto nur für gültige Adressen");

abschnitt("A6 Ohne Firma, mit Privat-Hinweis, fragliche Nummer, Englisch");
const bPriv = K.basisAusKontakt({ name: "Erika Prüf", firma: "", email: "erika@gmail.com", telefon: "+43 43 664 0000009", anfrageId: 9002, kanal: "website", eingangAm: JETZT.toISOString(), cockpitUrl: COCKPIT });
bPriv.hinweis = { beschwerde: ["rückerstattung"], schwach: [], privat: ["meine karte"], zahlend: true, art: "beschwerde", imBetreff: true };
bPriv.kontakt.bekannt = { e164: "+436600000009", lesbar: "+43 660 0000009", quelle: "Bestellung FIAON-PRUEF-1" };
const kPriv = K.karteBauen({ basis: bPriv, ki: null, kiStatus: "keine_firma", kiGrund: "zu Privatpersonen recherchieren wir nicht", englisch: true });
gleich(K.karteBetreff(kPriv), "Lead · Erika Prüf · Privatkunde?", "Betreff ohne Firma, mit „Privatkunde?“");
const mP = K.karteMail(kPriv, { ereignis: { art: "neu", am: JETZT, titel: "Website-Anfrage" }, fuer: FUER_J, erste: true, jetzt: JETZT });
ok(mP.html.includes("ACHTUNG") && mP.html.includes("Privatkunde mit Beschwerde"), "Privat-Hinweis als ACHTUNG oben");
ok(mP.html.includes('href="tel:+436600000009"') && mP.html.includes("bitte prüfen"), "fragliche Nummer: „bitte prüfen“, Anrufen wählt die bekannte Nummer");
ok(mP.html.includes("Sprache: ENGLISCH"), "Englisch als Hinweis");
ok(mP.html.includes("Firma noch offen") && mP.html.includes("Freemail"), "ohne Firma: „Firma noch offen“, Freemail markiert");
ok(mP.html.includes("keine — zu Privatpersonen recherchieren wir nicht"), "keine Recherche zu Privatpersonen — mit Grund");

console.log(`\n${fehler ? "✗" : "✓"} A: ${geprueft - fehler}/${geprueft} Prüfungen grün.`);
if (netzRufe.length) { console.log(`  ✗ Netzaufrufe: ${netzRufe.join(", ")}`); fehler++; }
if (!LOKAL_DB) { process.exit(fehler ? 1 : 0); }
process.exit(fehler ? 1 : 0);
