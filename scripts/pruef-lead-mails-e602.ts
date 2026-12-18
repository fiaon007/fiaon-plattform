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
const FUER_F = { rolle: "gespraech" as const, vorname: "Gesa", satz: "Dein Gespräch heute 14:30. Danach das Ergebnis eintragen." };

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
const terminE = { art: "termin_steht" as const, am: new Date(JETZT.getTime() + 29 * 60_000), titel: "hat selbst gebucht: heute 14:30 bei Gesa", abschnitte: d2.abschnitte };
const kTermin = K.karteBauen({ basis: bMax, ki: kiMax(true), kiAm: JETZT.toISOString(), termin: { beginn: "2026-12-18T13:30:00.000Z", bei: "Gesa Prüf", art: "Erstgespräch", status: "gebucht" } });
const m2 = K.karteMail(kTermin, { ereignis: terminE, fuer: FUER_J, erste: false, betreff: stamm, jetzt: terminE.am });
ablegen("2-termin-steht-justin", m2.html);
gleich(m2.betreff, stamm, "Folgemail: genau derselbe Betreff (kein „Re:“)");
const iNeu = m2.html.indexOf(">NEU · 09:41<");
ok(iNeu > 0 && iNeu < m2.html.indexOf(">Max Prüfmann<"), "NEU · 09:41 steht über der Karte");
ok(m2.vorschau.startsWith("Max Prüfmann · Prüfwolke Cloud GmbH · NEU 09:41: hat selbst gebucht"), `Vorschau: Name, Firma, dann was neu ist (${m2.vorschau})`);
ok(m2.html.includes("WAS ER SELBST ERZÄHLT HAT") && m2.html.includes("ZUM ANLASS"), "Anlass-Abschnitte stehen in der Mail");
ok(m2.html.includes(">heute 14:30<") && m2.html.includes("bei Gesa Prüf"), "Termin in der Urteilszeile");
const fF = K.fuerDichSatz(kTermin, "gespraech", "Gesa", terminE.am);
ok(fF.startsWith("Dein Gespräch heute 14:30"), `Für dich, Gesa: ${fF}`);
const fJ = K.fuerDichSatz(kTermin, "justin", "Justin", terminE.am);
ok(fJ.startsWith("Nichts zu tun — nur zur Info. Gesa Prüf führt das Gespräch heute 14:30"), `Für dich, Justin: ${fJ}`);
const fD = K.fuerDichSatz(kTermin, "team", "Daniel", terminE.am);
ok(fD.startsWith("Erledigt — er hat einen Termin"), `Für dich, Daniel: ${fD}`);
const m2f = K.karteMail(kTermin, { ereignis: terminE, fuer: { rolle: "gespraech", vorname: "Gesa", satz: fF }, erste: true, jetzt: terminE.am });
ablegen("3-termin-steht-gespraechsperson", m2f.html);
ok(m2f.html.includes(">NEU · 09:41<"), "auch die erste Mail an Gesa (ein Termin, kein Eingang) zeigt, was neu ist");

// Beispiel für Daniel: die Erinnerung als Folgemail in seinem Faden (für die Fotos).
const mD = K.karteMail(K.karteBauen({ basis: bMax, ki: kiMax(false), kiAm: JETZT.toISOString() }), {
  ereignis: { art: "erinnerung", am: new Date(JETZT.getTime() + 15 * 60_000), titel: "wartet seit 15 Minuten (Dienstzeit) auf deinen Anruf",
    abschnitte: [{ titel: null, zeilen: ["Max Prüfmann wartet seit 15 Minuten (Dienstzeit) auf deinen Anruf — der Auftrag ist noch nicht geöffnet.", "Nach dem Anruf das Ergebnis im Cockpit eintragen — auch „nicht erreicht“."] }] },
  fuer: FUER_D, erste: false, betreff: stamm, jetzt: new Date(JETZT.getTime() + 15 * 60_000),
});
ablegen("5-erinnerung-daniel", mD.html);
ok(mD.html.includes(">NEU · 09:27<") && mD.html.includes("Für dich, Daniel:") && !mD.html.includes(">Ich rufe selbst an<"), "Daniel: Erinnerung mit NEU-Zeile, ohne Justins Knopf");

abschnitt("A4 Jede Mail-Art rendert (Justin, Daniel, Gesa)");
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

abschnitt("A7 Der Faden (rein): Kopfzeilen auf die erste Mail, Schlüssel, alter Faden");
const FD = await import("../server/lib/fiaon-lead-faden");
gleich(JSON.stringify(FD.leadSchluessel({ firmaId: 5, anfrageId: 7, terminId: 9 })), JSON.stringify(["firma:5", "anfrage:7", "termin:9"]), "Schlüssel: Firma, Anfrage, Termin");
gleich(JSON.stringify(FD.leadSchluessel({ firmaId: null, anfrageId: 0 })), "[]", "ohne Bezug: kein Schlüssel");
gleich(FD.fadenKopfzeilen(null), null, "erste Mail: keine Kopfzeilen");
const z1 = FD.fadenNachVersand(null, { lead: "firma:5", an: "js@fiaon.com", betreff: "Lead · A · B", messageId: "<eins@x.invalid>" });
const k1 = FD.fadenKopfzeilen(z1)!;
ok(k1["In-Reply-To"] === "<eins@x.invalid>" && k1.References === "<eins@x.invalid>", "zweite Mail: In-Reply-To/References = erste");
const z3 = FD.fadenNachVersand(FD.fadenNachVersand(z1, { lead: "firma:5", an: "js@fiaon.com", betreff: "x", messageId: "<zwei@x.invalid>" }), { lead: "firma:5", an: "js@fiaon.com", betreff: "x", messageId: "<drei@x.invalid>" });
const k3 = FD.fadenKopfzeilen(z3)!;
ok(k3["In-Reply-To"] === "<eins@x.invalid>" && k3.References === "<eins@x.invalid> <zwei@x.invalid> <drei@x.invalid>", `vierte Mail: In-Reply-To = erste, References = alle (${k3.References})`);
gleich(z3.betreff, "Lead · A · B", "der Betreff bleibt der der ersten Mail");
let viele = z1; for (let i = 0; i < 60; i++) viele = FD.fadenNachVersand(viele, { lead: "firma:5", an: "js@fiaon.com", betreff: "x", messageId: `<n${i}@x.invalid>` });
ok(viele.ids.length <= 30 && viele.ids[0] === "<eins@x.invalid>" && viele.ersteId === "<eins@x.invalid>", "viele Mails: höchstens 30 IDs, die erste bleibt");
ok(FD.fadenKopfzeilen(viele)!.References.split(" ").length === 10, "References: die erste und die letzten neun");
const ohneId = FD.fadenNachVersand(null, { lead: "anfrage:1", an: "x@fiaon.com", betreff: "Lead · X", messageId: null });
gleich(FD.fadenKopfzeilen(ohneId), null, "Brevo ohne Message-ID: der Betreff hält den Faden allein");
gleich(FD.fadenKopfzeilen({ ersteId: "kaputt", ids: ["<a b>"] }), null, "ungültige IDs gehen nie in den Kopf");
const alt = FD.altFadenAus("Lead: Prüfwolke Cloud GmbH · heiß", { "In-Reply-To": "<b@x.invalid>", References: "<a@x.invalid> <b@x.invalid>" });
ok(alt?.betreff === "Lead: Prüfwolke Cloud GmbH · heiß" && alt.ids.join(" ") === "<a@x.invalid> <b@x.invalid>", "alter Faden: Betreff und IDs");
gleich(FD.altFadenAus(null, null), null, "kein alter Faden");

abschnitt("A8 Die Person (Recherche mit KI-Attrappe): Schema, Deckel, Wände, Vermutungen nur mit Beleg");
const H = await import("../server/lib/fiaon-lead-hintergrund");
const SRC = { firma: "https://pruefwolke.invalid/team", reg: "https://register.invalid/person/max-pruefmann", pod: "https://podcast.invalid/folge-87",
  insta: "https://www.instagram.com/maxpruef", privat: "https://blog.invalid/privat", liste: "https://liste.invalid/treffer", fremd: "https://andere.invalid/x" };
const seitenText: Record<string, string | null> = {
  [SRC.firma]: "Unser Team: Max Prüfmann, Geschäftsführer der Prüfwolke Cloud GmbH, gründete die Firma 2019.",
  [SRC.reg]: "Max Prüfmann — Geschäftsführer der Prüfwolke Cloud GmbH seit 03/2019; früher Geschäftsführer der Prüf Labs UG (gelöscht 2019).",
  [SRC.liste]: null, // nicht lesbar → ein zitierter Treffer bleibt nur „unbestätigt“
  [SRC.fremd]: "Hier steht ein ganz anderer Mensch namens Erika Beispiel im Register.",
};
let kiBody: any = null;
const personRoh = (o: any = {}) => ({
  kurz: { text: "Max Prüfmann ist Gründer und Geschäftsführer der Prüfwolke Cloud GmbH.", url: SRC.firma, zitat: "Max Prüfmann, Geschäftsführer der Prüfwolke Cloud GmbH", datum: "12/2026" },
  mandate: [
    { firma: "Prüfwolke Cloud GmbH", rolle: "Geschäftsführer", zeitraum: "seit 03/2019", status: "aktiv", text: "Max Prüfmann ist Geschäftsführer.", url: SRC.reg, zitat: "Max Prüfmann — Geschäftsführer der Prüfwolke Cloud GmbH seit 03/2019", datum: "" },
    { firma: "Prüf Labs UG", rolle: "Geschäftsführer", zeitraum: "2016–2019", status: "frueher", text: "Früher Geschäftsführer.", url: SRC.reg, zitat: "früher Geschäftsführer der Prüf Labs UG (gelöscht 2019)", datum: "2019" },
    { firma: "Namensvetter GmbH", rolle: "Prokurist", zeitraum: "", status: "aktiv", text: "Prokurist.", url: SRC.fremd, zitat: "ein ganz anderer Mensch namens Erika Beispiel", datum: "" },
  ],
  bekanntmachungen: [],
  werdegang: [{ text: "Max Prüfmann war Leiter Cloud in einem Systemhaus.", url: SRC.firma, zitat: "Max Prüfmann, Geschäftsführer", datum: "" },
    { text: "Max Prüfmann ist verheiratet und hat zwei Kinder.", url: SRC.privat, zitat: "Max Prüfmann ist verheiratet", datum: "" }],
  auftritte: [{ text: "Max Prüfmann war Gast im Podcast Beispiel Digital.", url: SRC.pod, zitat: "Zu Gast: Max Prüfmann von Prüfwolke", datum: "14.04.2026" },
    { text: "Max Prüfmann postet Urlaubsfotos.", url: SRC.insta, zitat: "Max Prüfmann am Strand", datum: "" }],
  zitate: [{ text: "Max Prüfmann über Wachstum.", url: SRC.pod, zitat: "Max Prüfmann: Wachstum finanzieren wir lieber ohne neue Anteile.", datum: "14.04.2026" },
    { text: "Max Prüfmann kurz.", url: SRC.pod, zitat: "Max Prüfmann: Ja.", datum: "" }],
  social: [], bewertungen: [],
  treffer: [{ text: "Max Prüfmann steht auf einer Warnliste.", url: SRC.liste, zitat: "Max Prüfmann — Eintrag auf der Warnliste der Aufsicht", datum: "01.12.2026", art: "warnliste" }],
  wie_er_tickt: { text: "Sachlich und zahlengetrieben.", belege: [SRC.pod] },
  was_er_will: { text: "Kapital ohne neue Anteile.", belege: [SRC.insta] },
  aufhaenger: [{ text: "„Ich habe Sie im Podcast gehört …“", belege: [SRC.pod] }, { text: "„Wie geht es Ihrer Familie?“", belege: [SRC.pod] }, { text: "Ohne Beleg.", belege: [] }],
  risiken: [{ text: "Frühere Firma 2019 gelöscht.", belege: [SRC.reg] }],
  ...o,
});
H.hintergrundKiSetzen(async (body) => {
  kiBody = body;
  const d = { firma_gefunden: true, kurzportraet: { text: "Cloud-Dienste für den Mittelstand.", url: SRC.firma, zitat: "Prüfwolke Cloud GmbH" }, branche: { text: "", url: "", zitat: "" },
    gegruendet: { text: "", url: "", zitat: "" }, sitz: { text: "", url: "", zitat: "" }, mitarbeiter: { text: "", url: "", zitat: "" }, umsatz: { text: "", url: "", zitat: "" },
    us_bezug: { text: "", url: "", zitat: "" }, person_rolle: { text: "", url: "", zitat: "" }, presse: [], bewertungen: [], auffaelligkeiten: [], hinweis: "",
    ...(/"wie_er_tickt"/.test(JSON.stringify(body?.text?.format?.schema ?? {})) ? { person: personRoh() } : {}) };
  const quellen = Object.values(SRC).map((url) => ({ url }));
  return { ok: true, status: 200, roh: { status: "completed", usage: { input_tokens: 60_000, output_tokens: 3000 }, output: [
    ...Array.from({ length: 12 }, () => ({ type: "web_search_call", action: { sources: quellen } })),
    { type: "message", content: [{ type: "output_text", text: JSON.stringify(d), annotations: [{ type: "url_citation", url: SRC.liste }] }] }] } };
});
H.hintergrundSeitenSetzen(async (u) => (u in seitenText ? seitenText[u] : "Seite ohne Bezug"));
const LAGE = { an: true, deckelUsd: 8, fristMs: 5000, heuteUsd: 0, anbieter: "openai" as const, pause: null, stundeAnzahl: 0, kasseFrei: true, ohneBuchung: true };
const EIN = { firma: "Prüfwolke Cloud GmbH", domain: "pruefwolke.invalid", land: "DE", register: "Prüfwolke Cloud GmbH · HRB 000123", anfragenderImRegister: true, impressum: null, antworten: [], person: "Max Prüfmann", namen: ["Max Prüfmann"] };
const ohneP = await H.hintergrundPruefen({ ...EIN }, LAGE);
ok(ohneP.ok && !("person" in (ohneP as any).ergebnis) && kiBody?.max_tool_calls === undefined && !/wie_er_tickt/.test(JSON.stringify(kiBody?.text?.format?.schema)), "Schalter aus: wie bisher (kein Block „person“, keine Suchgrenze)");
const mitP = await H.hintergrundPruefen({ ...EIN, mitPerson: true }, LAGE);
ok(mitP.ok, "mit Person: Check ok");
ok(kiBody?.max_tool_calls === H.PERSON_SUCHEN_MAX && /wie_er_tickt/.test(JSON.stringify(kiBody?.text?.format?.schema)) && /DIE PERSON/.test(String(kiBody?.instructions)) && /"personen_recherche": "ja/.test(String(kiBody?.input)), "mit Person: Schema + Anweisung + DATEN-Hinweis + höchstens 16 Suchen");
ok(/VERBOTEN: Familie|Auch hier VERBOTEN: Familie/.test(String(kiBody?.instructions)) && /nie einloggen/.test(String(kiBody?.instructions)), "Anweisung: Privates verboten, LinkedIn/XING nie mit Login");
const P = mitP.ok ? mitP.ergebnis.person! : null;
ok(!!P, "Block „person“ da");
gleich(P?.mandate.map((m) => m.firma).join(", "), "Prüfwolke Cloud GmbH, Prüf Labs UG", "Mandate: belegt (Seite gelesen, Zitat wörtlich, Name auf der Seite) — der Namensvetter fällt weg");
ok(P?.mandate[0]?.status === "aktiv" && P?.mandate[1]?.status === "frueher" && P?.mandate[0]?.zeitraum === "seit 03/2019", "Mandat: Status und Zeitraum");
ok(P?.werdegang.length === 1 && !JSON.stringify(P).includes("verheiratet"), "Privatleben-Wand: „verheiratet, zwei Kinder“ fällt weg");
ok(P?.auftritte.length === 1 && !JSON.stringify(P).includes("instagram"), "Instagram ist nie Quelle einer Aussage zur Person");
ok(P?.zitate.length === 1 && P.zitate[0].datum === "14.04.2026", "Zitat: wörtlich (≥ 20 Zeichen), mit Datum");
ok(P?.treffer.length === 1 && P.treffer[0].unbestaetigt === true, "Listen-Treffer auf unlesbarer Seite: nur „unbestätigt“, nie ACHTUNG");
ok(!!P?.wieErTickt && P.wieErTickt.belege[0] === SRC.pod, "Vermutung „Wie er tickt“ mit Beleg bleibt");
gleich(P?.wasErWill, null, "Vermutung, deren einziger Beleg verworfen wurde (Instagram), fällt weg");
gleich(P?.aufhaenger.length, 1, "Aufhänger: der private („Familie“) und der ohne Beleg fallen weg");
ok((P?.verworfen ?? 0) >= 6, `verworfen gezählt (${P?.verworfen})`);
ok(mitP.ok && mitP.ergebnis.kostenCents > 0 && mitP.ergebnis.suchen === 12, `Kosten je Lead gebucht (${mitP.ok ? mitP.ergebnis.kostenCents : 0} Cent bei 12 Suchen)`);
ok(H.hatNeues(mitP.ok ? mitP.ergebnis : ({} as any)), "ein Treffer zur Person ist „neu“ (Nachtrag)");
const kurzName = await H.hintergrundPruefen({ ...EIN, person: "Max", mitPerson: true }, LAGE);
ok(kurzName.ok && !("person" in kurzName.ergebnis) && kiBody?.max_tool_calls === undefined, "ohne Nachnamen: keine Personen-Recherche");
const deckelMit = await H.hintergrundPruefen({ ...EIN, mitPerson: true }, { ...LAGE, heuteUsd: 6.5 });
const deckelOhne = await H.hintergrundPruefen({ ...EIN }, { ...LAGE, heuteUsd: 6.5 });
ok(!deckelMit.ok && deckelMit.status === "deckel" && !deckelMit.gerufen && deckelOhne.ok, "Tagesdeckel: mit Person die höhere Schätzung (6,50 + 1,60 > 8 $) — kein Aufruf");
const kMitP = K.karteBauen({ basis: bMax, ki: mitP.ok ? mitP.ergebnis : null, kiAm: JETZT.toISOString() });
const mMitP = K.karteMail(kMitP, { ereignis: neuE, fuer: FUER_J, erste: true, jetzt: JETZT });
ablegen("4-neu-mit-person-echt-geprueft", mMitP.html);
ok(mMitP.html.includes("unbestätigt, bitte selbst prüfen: Max Prüfmann steht auf einer Warnliste") && mMitP.html.includes(">Warnlisten<"), "Karte: unbestätigter Listen-Treffer gelb in der Ampel, mit Hinweis");
ok(mMitP.html.includes("ALLE MANDATE") && mMitP.html.includes("Wie er tickt") && !mMitP.html.includes("Was er wirklich will"), "Karte: Mandate und nur belegte Vermutungen");
H.hintergrundKiSetzen(null); H.hintergrundSeitenSetzen(null);

abschnitt("A9 Quelltext-Wände");
const qKarte = lies("server/lib/fiaon-lead-karte.ts");
ok(!/sqlPool|from "\.\/db-pool"|fetch\(/.test(qKarte), "die Karte ist rein (keine Datenbank, kein Netz)");
ok(!/["`]Hallo /.test(qKarte), "die Karte schreibt kein „Hallo …“");
const qFaden = lies("server/lib/fiaon-lead-faden.ts");
ok(/In-Reply-To/.test(qFaden) && /LEAD_MAIL_KARTE_SCHLUESSEL = "lead_mail_karte_an"/.test(qFaden), "Faden: Kopfzeilen und Schalter");
for (const f of ["server/lib/fiaon-lead-dossier.ts", "server/lib/fiaon-lead-weg.ts", "server/lib/fiaon-lead-takt.ts", "server/lib/fiaon-global-lead-post.ts", "server/lib/fiaon-termin-meldung.ts"]) {
  ok(/leadKarteSenden/.test(lies(f)) && /leadMailKarteAn/.test(lies(f)), `${f}: sendet über die Visitenkarte (mit Schalter)`);
}

console.log(`\n${fehler ? "✗" : "✓"} A: ${geprueft - fehler}/${geprueft} Prüfungen grün.`);
if (netzRufe.length) { console.log(`  ✗ Netzaufrufe: ${netzRufe.join(", ")}`); fehler++; }
if (!LOKAL_DB) { console.log("(Teil B übersprungen — keine lokale Prüfdatenbank)"); process.exit(fehler ? 1 : 0); }

// ═══════════════════════════════════════════════════════════════════════════
// B — LOKALE DATENBANK (Wegwerf-Kopie)
// ═══════════════════════════════════════════════════════════════════════════
{
  const { randomBytes } = await import("node:crypto");
  const { sqlPool: sql } = await import("../server/lib/db-pool");
  const D = await import("../server/lib/fiaon-lead-dossier");
  const G = await import("../server/lib/fiaon-global-termin");
  const LW = await import("../server/lib/fiaon-lead-weg");
  const T = await import("../server/lib/fiaon-lead-takt");
  const M = await import("../server/lib/fiaon-meta-leads");
  const GG = await import("../server/lib/fiaon-global-gespraech");
  const LP = await import("../server/lib/fiaon-global-lead-post");
  const LAUF = randomBytes(3).toString("hex");
  const DOM = `e602-${LAUF}.invalid`;
  const mailVon = (n: number) => `e602-${LAUF}-${n}@${DOM}`;
  const nummer = (n: number) => `+49153${String(parseInt(LAUF, 16) % 100000).padStart(5, "0")}${String(n).padStart(3, "0")}`;
  const MELDE = `e602-${LAUF}@fiaon.com`;
  const gesendet: any[] = [];
  let mid = 0;
  const attrappe = (quelle: string) => async (m: any) => { mid++; gesendet.push({ ...m, _quelle: quelle }); return { ok: true, messageId: `<e602-${LAUF}-${mid}@example.com>` }; };
  D.dossierVersandSetzen(attrappe("dossier"));
  T.leadTaktVersandSetzen(attrappe("takt"));
  LW.leadWegVersandSetzen(attrappe("weg"));
  LP.leadPostMeldungSetzen(attrappe("post"));
  const setze = (k: string, v: string) => sql`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${k}, ${v}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;

  abschnitt("B1 Der Faden je Lead und Empfänger (echte Tabelle)");
  await D.leadDossierSchema();
  await FD.leadFadenSchema();
  await sql`DELETE FROM fiaon_settings WHERE key = ${FD.LEAD_MAIL_KARTE_SCHLUESSEL}`;
  ok(await FD.leadMailKarteAn(), "Vorgabe: Visitenkarte AN");
  const F = 900000 + (parseInt(LAUF, 16) % 90000), A = F + 1;
  const sende = (bezug: any, an: string, art: any = "neu", altFaden: any = null) => FD.leadKarteSenden({
    lead: bezug, an, name: "Prüf", antwortAn: "js@fiaon.com", karte: kMax, ereignis: { art, am: JETZT, titel: "Prüfereignis" }, fuer: FUER_J, altFaden, versand: attrappe("faden"), jetzt: JETZT,
  });
  gesendet.length = 0;
  const s1 = await sende({ anfrageId: A }, "js@fiaon.com");
  const s2 = await sende({ firmaId: F, anfrageId: A }, "js@fiaon.com", "termin_steht");
  const s3 = await sende({ firmaId: F }, "js@fiaon.com", "anruf_karte");
  ok(s1.ok && s1.erste && !gesendet[0].kopfzeilen, "erste Mail: neuer Faden, ohne Kopfzeilen");
  gleich(s1.betreff, "Lead · Max Prüfmann · Prüfwolke Cloud GmbH · heiß", "Betreff der ersten Mail");
  ok(gesendet.every((m) => m.betreff === s1.betreff), "alle drei Mails: GLEICHER Betreff (kein „Re:“)");
  ok(!s2.erste && gesendet[1].kopfzeilen?.["In-Reply-To"] === s1.messageId, "zweite Mail (mit Firma statt nur Anfrage): In-Reply-To auf die erste");
  ok(gesendet[2].kopfzeilen?.["In-Reply-To"] === s1.messageId && gesendet[2].kopfzeilen?.References === `${s1.messageId} ${s2.messageId}`, "dritte Mail (nur Firma): In-Reply-To = erste, References = erste + zweite");
  ok(gesendet.every((m) => m.absenderName === "FIAON Leads" && typeof m.html === "string" && m.html.startsWith("<!doctype html>") && m.antwortAn?.email === "js@fiaon.com"), "Absender „FIAON Leads“, fertiges HTML, Antwort-an js@");
  ok(gesendet[1].html.includes(">NEU · ") && !gesendet[0].html.includes(">NEU · "), "Folgemail mit NEU-Zeile, erste ohne");
  const s4 = await sende({ firmaId: F }, MELDE, "neu");
  ok(s4.erste && !gesendet[3].kopfzeilen, "ein anderer Empfänger (Daniel) hat seinen EIGENEN Faden");
  const [zeilen] = (await sql`SELECT COUNT(*)::int AS n FROM fiaon_lead_mailfaden WHERE lead = ANY(${[`firma:${F}`, `anfrage:${A}`]})`) as any[];
  gleich(Number(zeilen?.n), 2, "zwei Fäden (Justin, Daniel) — nicht vier");
  // Zwei Meldungen gleichzeitig zu einem neuen Lead → ein Faden
  gesendet.length = 0;
  const [p1, p2] = await Promise.all([sende({ firmaId: F + 5 }, "js@fiaon.com"), sende({ firmaId: F + 5 }, "js@fiaon.com", "recherche")]);
  ok(p1.ok && p2.ok && [p1.erste, p2.erste].filter(Boolean).length === 1, "gleichzeitig: genau EINE erste Mail");
  ok(gesendet.filter((m) => m.kopfzeilen?.["In-Reply-To"]).length === 1 && p1.betreff === p2.betreff, "… die zweite hängt sich an die erste (gleicher Betreff, Kopfzeile)");
  // Alter Faden (vor E-602) wird übernommen
  gesendet.length = 0;
  const sa = await sende({ firmaId: F + 7 }, "js@fiaon.com", "termin_steht", { betreff: "Lead: Prüfwolke Cloud GmbH · heiß", ids: ["<alt-1@example.com>"] });
  ok(!sa.erste && gesendet[0].betreff === "Lead: Prüfwolke Cloud GmbH · heiß" && gesendet[0].kopfzeilen?.["In-Reply-To"] === "<alt-1@example.com>", "alter Faden: alter Betreff, Kopfzeilen auf die alte Mail");
  const sb = await sende({ firmaId: F + 7 }, "js@fiaon.com", "anruf_karte");
  ok(sb.betreff === "Lead: Prüfwolke Cloud GmbH · heiß" && String(gesendet[1].kopfzeilen?.References).startsWith("<alt-1@example.com>"), "… und bleibt danach dabei");
  // Prüfversand: eigener Betreff, kein Faden
  gesendet.length = 0;
  const pv = await FD.leadKarteSenden({ lead: { firmaId: F }, an: "js@fiaon.com", name: "Justin", antwortAn: "js@fiaon.com", karte: kMax, ereignis: { art: "pruefversand", am: JETZT, titel: "Prüfversand" }, fuer: FUER_J, versand: attrappe("faden"), ohneFaden: { betreff: "Prüfversand · Lead · X" } });
  ok(pv.ok && gesendet[0].betreff === "Prüfversand · Lead · X" && !gesendet[0].kopfzeilen, "Prüfversand: eigener Betreff, keine Kopfzeilen");

  abschnitt("B2 Echte Wege: Dossier an Justin, T1 an Daniel, Buchung, D2, D3 — je Empfänger EIN Faden");
  const [kal] = (await sql`INSERT INTO fiaon_agents (name, first_name, email, active, is_test_account, rolle) VALUES ('Pruef Kalender', 'Pruef', ${`kal-${LAUF}@example.com`}, TRUE, TRUE, 'agent') RETURNING id`) as any[];
  const [zst] = (await sql`INSERT INTO fiaon_agents (name, first_name, email, active, is_test_account, rolle) VALUES ('Pruef Vertrieb', 'Pruef', ${`vt-${LAUF}@example.com`}, TRUE, FALSE, 'agent') RETURNING id`) as any[];
  const KAL = Number(kal.id), ZST = Number(zst.id);
  for (const wt of [1, 2, 3, 4, 5]) await sql`INSERT INTO fiaon_agent_verfuegbarkeit (agent_id, wochentag, von, bis, aktiv) VALUES (${KAL}, ${wt}, '07:00', '20:00', TRUE), (${ZST}, ${wt}, '07:00', '20:00', TRUE)`;
  await setze("gruender_termin_agent_id", String(KAL));
  await setze("global_zustaendig_agent_id", String(ZST));
  await sql`DELETE FROM fiaon_settings WHERE key = ANY(${["global_kalender_agent_id", "global_lead_pro_tag", "global_kalender_gesamt_pro_tag", "lead_meldung_an", "lead_takt_an"]})`;
  await setze("global_termin_pro_tag", "8");
  await setze("global_lead_meldung_an", MELDE);
  await setze("lead_takt_ab", new Date(Date.now() - 3_600_000).toISOString());
  await setze(L.LEAD_DOSSIER_SCHLUESSEL.an, "1");
  await setze(L.LEAD_DOSSIER_SCHLUESSEL.kiAn, "0");
  await setze(L.LEAD_DOSSIER_SCHLUESSEL.sammelAn, "0");
  await setze(L.LEAD_DOSSIER_SCHLUESSEL.ab, new Date(Date.now() - 2_000).toISOString());
  await M.metaTabellen();
  await LW.leadWegSchema();
  await GG.ensureGlobalGespraechSpalten();
  await T.leadTaktBereit();
  const kontakt = (n: number) => ({ name: `Pruef Person${n}`, vorname: "Pruef", nachname: `Person${n}`, firma: `Pruef Logistik ${LAUF} ${n} GmbH`, email: mailVon(n), telefon: nummer(n), paket: null, paketText: null, land: "DE", sprache: "de" as const });
  const A1 = (await G.globalAnfrageAnnehmen({ kontakt: kontakt(1) as any, wunschzeit: null, text: "Prüfanfrage zu FIAON Global", ip: "198.51.100.61" })).anfrageId;
  const fuerLead = (m: any) => String(m.betreff).includes(`Pruef Logistik ${LAUF} 1 GmbH`);
  gesendet.length = 0;
  const t1 = await T.t1Senden(A1);
  gleich(t1.ergebnis, "gesendet", "T1 gesendet");
  await D.leadDossierLauf();
  const anDaniel = () => gesendet.filter((m) => m.an === MELDE && fuerLead(m));
  const anJustin = () => gesendet.filter((m) => m.an === "js@fiaon.com" && fuerLead(m));
  gleich(anDaniel().length, 1, "Daniel: eine Lead-Meldung");
  gleich(anJustin().length, 1, "Justin: ein Dossier");
  const d1 = anDaniel()[0], j1 = anJustin()[0];
  ok(/^Lead · Pruef Person1 · Pruef Logistik [0-9a-f]+ 1 GmbH/.test(String(d1?.betreff)) && d1?.betreff === j1?.betreff, `Betreff „Lead · Name · Firma …“ bei beiden (${d1?.betreff})`);
  ok(!d1?.kopfzeilen && !j1?.kopfzeilen, "beide: erste Mail ihres Fadens");
  ok(String(d1?.html).includes("Für dich, Pruef:") && String(d1?.html).includes("anrufen") && !String(d1?.html).includes(">Ich rufe selbst an<"), "Daniel: „Für dich“ mit Anruf-Auftrag, ohne Justins Knopf");
  ok(String(d1?.html).includes("SO GEHT") && String(d1?.html).includes("Termin bei Justin eintragen"), "Daniel: „So geht's“ aus der bisherigen Lead-Meldung bleibt");
  ok(String(j1?.html).includes(">Ich rufe selbst an<") && String(j1?.html).includes("Auftrag an Pruef Vertrieb"), "Justin: Knopf „Ich rufe selbst an“ und wer anruft");
  ok(String(j1?.html).includes('href="tel:+49153') && String(j1?.html).includes('href="https://wa.me/49153') && String(j1?.html).includes(`href="mailto:${mailVon(1)}"`), "Justin: tel:, wa.me und mailto oben");
  const [tk] = (await sql`SELECT t1_betreff, t1_id FROM fiaon_lead_takt WHERE anfrage_id = ${A1}`) as any[];
  ok(tk?.t1_betreff === d1?.betreff && tk?.t1_id, "T1-Zeile merkt den neuen Betreff und die ID");

  // „Ich rufe selbst an“ → Daniels Auftrag zu, Nachtrag „Erledigt“ in SEINEM Faden.
  const [dz] = (await sql`SELECT id FROM fiaon_lead_dossier WHERE anlass = 'anfrage' AND anlass_id = ${A1}`) as any[];
  const sa1 = await D.selbstAnrufen(Number(dz?.id));
  ok(sa1.ok, `„Ich rufe selbst an“ (${sa1.text})`);
  // Buchung über den persönlichen Link → D2 und D3 in Justins Faden.
  const a0 = await G.globalAngebotLaden();
  const link = await LW.leadCodeSichern(A1);
  const tag1 = a0.tage[0];
  const b1 = tag1 ? await G.globalTerminBuchen({ kontakt: kontakt(1) as any, tag: tag1.tag, zeit: tag1.zeiten[0], thema: null, code: link!.code }) : ({ ok: false, error: "kein freier Tag" } as any);
  ok(b1.ok, `Buchung über den Link (${b1.ok ? "ok" : b1.error})`);
  const TID = b1.ok ? b1.terminId : 0;
  for (let i = 0; i < 40 && anDaniel().length < 2; i++) await new Promise((r) => setTimeout(r, 100));
  const d2Daniel = anDaniel()[1];
  ok(!!d2Daniel && d2Daniel.betreff === d1?.betreff && d2Daniel.kopfzeilen?.["In-Reply-To"] === tk?.t1_id, "Daniel: „Erledigt“ im SELBEN Faden (gleicher Betreff, In-Reply-To auf die Lead-Meldung)");
  ok(String(d2Daniel?.html).includes(">NEU · ") && String(d2Daniel?.html).includes("ERLEDIGT: Justin ruft") && String(d2Daniel?.html).includes("Bitte nicht mehr anrufen"), "… mit NEU-Zeile „ERLEDIGT: Justin ruft … selbst an“ und „Für dich: Bitte nicht mehr anrufen“");
  gleich(await LW.terminStehtMelden(TID), "gesendet", "D2 gesendet");
  await sql`UPDATE fiaon_termine SET beginn = date_trunc('minute', NOW()) + INTERVAL '50 minutes' WHERE id = ${TID}`;
  gleich(await LW.anrufKartenSenden(new Date()), 1, "D3 gesendet");
  const js = anJustin();
  gleich(js.length, 3, "Justin: Dossier, „Termin steht“, Anruf-Karte");
  ok(js.every((m) => m.betreff === j1?.betreff), "Justin: alle drei mit GLEICHEM Betreff");
  ok(js[1]?.kopfzeilen?.["In-Reply-To"] && js[1].kopfzeilen["In-Reply-To"] === js[2]?.kopfzeilen?.["In-Reply-To"], "Justin: D2 und D3 antworten auf die erste Mail");
  ok(String(js[2]?.kopfzeilen?.References ?? "").split(" ").length === 2, "Justin: References der Anruf-Karte = Dossier + D2");
  ok(String(js[1]?.html).includes(">NEU · ") && String(js[1]?.html).includes("persönlichen Link gebucht"), "D2: NEU-Zeile „hat selbst über seinen persönlichen Link gebucht“");
  ok(String(js[2]?.html).includes("FÜR DEIN GESPRÄCH") && String(js[2]?.html).includes(">Ergebnis eintragen<"), "D3: Gesprächshilfe und „Ergebnis eintragen“ bleiben");
  ok(js.every((m) => m.html.length < 100_000), "jede Mail unter 100 KB");

  abschnitt("B3 Termin-Meldung (/justin) eines Business-Leads: Visitenkarte im Faden beim Empfänger, über Brevo");
  const TM = await import("../server/lib/fiaon-termin-meldung");
  const [pj] = (await sql`INSERT INTO fiaon_persons (person_ref, kind, first_name, last_name, primary_email, primary_phone)
    VALUES (${`E602J-${LAUF}`}, 'private', 'Pruef', 'Person1', ${mailVon(1)}, ${nummer(1)}) RETURNING id`) as any[];
  const [tj] = (await sql`INSERT INTO fiaon_termine (person_id, agent_id, beginn, dauer_min, status, quelle, herkunft, notiz)
    VALUES (${pj.id}, ${KAL}, NOW() + INTERVAL '9 days', 30, 'gebucht', 'gruender', 'gruender_seite', 'Anliegen: Prüfung') RETURNING id, beginn`) as any[];
  const brevo: any[] = [];
  const netzWache = globalThis.fetch;
  process.env.BREVO_API_KEY = "attrappe-nur-pruefstand";
  globalThis.fetch = (async (url: any, init: any) => {
    const u = String(url?.url ?? url);
    if (!u.startsWith("https://api.brevo.com/")) { netzRufe.push(u); throw new Error(`Prüfstand: kein Netz (${u.slice(0, 60)})`); }
    brevo.push(init?.body ? JSON.parse(String(init.body)) : null);
    return new Response(JSON.stringify({ messageId: `<brevo-${LAUF}-${brevo.length}@example.com>` }), { status: 201, headers: { "content-type": "application/json" } });
  }) as any;
  try {
    const gm = await TM.buchungMelden(Number(tj.id), tj.beginn, "gruender");
    ok(gm.gemeldet, `/justin-Buchung gemeldet (${gm.grund ?? "ok"})`);
    const b1m = brevo[brevo.length - 1];
    ok(/^Lead · Pruef Person1 · Pruef Logistik [0-9a-f]+ 1 GmbH/.test(String(b1m?.subject)) && b1m?.sender?.name === "FIAON Leads", `Brevo: Betreff „Lead · …“, Absender „FIAON Leads“ (${b1m?.subject})`);
    ok(String(b1m?.htmlContent).includes(">NEU · ") && String(b1m?.htmlContent).includes("neuer Termin:") && String(b1m?.htmlContent).includes("Für dich, Pruef:"), "Visitenkarte mit NEU-Zeile „neuer Termin“ und „Für dich“");
    ok(String(b1m?.textContent).startsWith("Pruef Person1 · Pruef Logistik"), "Textteil beginnt mit Name und Firma");
    ok(!b1m?.headers, "erste Mail an diesen Empfänger: ohne Kopfzeilen");
    const ab = await TM.absageMelden(Number(tj.id), tj.beginn, "gruender", "kunde");
    const b2m = brevo[brevo.length - 1];
    ok(ab.gemeldet && b2m?.subject === b1m?.subject && b2m?.headers?.["In-Reply-To"] === `<brevo-${LAUF}-${brevo.length - 1}@example.com>`, "Absage: gleicher Betreff, In-Reply-To auf die Buchungs-Mail (Brevo-Kopfzeilen)");
    ok(String(b2m?.htmlContent).includes("Termin ABGESAGT"), "… NEU-Zeile „Termin ABGESAGT“");
  } finally {
    delete process.env.BREVO_API_KEY;
    globalThis.fetch = netzWache;
  }

  abschnitt("B4 Personen-Recherche im echten Dossier-Lauf (Schalter an) und Kostendeckel je Lead");
  await setze(L.LEAD_DOSSIER_SCHLUESSEL.kiAn, "1");
  await setze(L.LEAD_DOSSIER_SCHLUESSEL.personAn, "1");
  H.hintergrundLageSetzen({ pause: null, anbieter: "openai", kasseFrei: true, stundeAnzahl: 0, heuteUsd: 0 });
  let kiRufe = 0, kiName = "", kiMaxSuchen: unknown = null;
  H.hintergrundKiSetzen(async (body) => {
    kiRufe++; kiMaxSuchen = body?.max_tool_calls;
    kiName = /"anfragende_person_nur_fuer_die_rolle": "([^"]+)"/.exec(String(body?.input))?.[1] ?? "";
    const dom = /"website_domain": "([^"]+)"/.exec(String(body?.input))?.[1] ?? DOM;
    const team = `https://${dom}/team`, reg = `https://register.invalid/p/${LAUF}`;
    const leer = { text: "", url: "", zitat: "" };
    const d = { firma_gefunden: true, kurzportraet: { text: "Spedition mit Lager.", url: team, zitat: "Spedition mit Lager" }, branche: leer, gegruendet: leer, sitz: leer, mitarbeiter: leer,
      umsatz: leer, us_bezug: leer, person_rolle: leer, presse: [], bewertungen: [], auffaelligkeiten: [], hinweis: "",
      person: { kurz: { text: `${kiName} führt die Spedition.`, url: team, zitat: `${kiName}, Geschäftsführer`, datum: "12/2026" },
        mandate: [{ firma: "Pruef Logistik GmbH", rolle: "Geschäftsführer", zeitraum: "seit 2020", status: "aktiv", text: "Geschäftsführer.", url: reg, zitat: `${kiName} ist Geschäftsführer seit 2020 laut Register`, datum: "" }],
        bekanntmachungen: [], werdegang: [], auftritte: [], zitate: [], social: [], bewertungen: [], treffer: [],
        wie_er_tickt: { text: "Pragmatisch.", belege: [team] }, was_er_will: { text: "", belege: [] }, aufhaenger: [], risiken: [] } };
    return { ok: true, status: 200, roh: { status: "completed", usage: { input_tokens: 50_000, output_tokens: 2500 }, output: [
      ...Array.from({ length: 9 }, () => ({ type: "web_search_call", action: { sources: [{ url: team }, { url: reg }] } })),
      { type: "message", content: [{ type: "output_text", text: JSON.stringify(d), annotations: [] }] }] } };
  });
  H.hintergrundSeitenSetzen(async (u) => (/register\.invalid/.test(u) ? `${kiName} ist Geschäftsführer seit 2020 laut Register` : `Unser Team: ${kiName}, Geschäftsführer. Spedition mit Lager.`));
  const A3 = (await G.globalAnfrageAnnehmen({ kontakt: kontakt(3) as any, wunschzeit: null, text: "Prüfanfrage drei", ip: "198.51.100.63" })).anfrageId;
  gesendet.length = 0;
  await D.leadDossierLauf();
  const j3 = gesendet.find((m) => m.an === "js@fiaon.com" && String(m.betreff).includes(`Pruef Logistik ${LAUF} 3 GmbH`));
  ok(kiRufe === 1 && kiMaxSuchen === H.PERSON_SUCHEN_MAX, `ein KI-Aufruf mit Suchgrenze (${kiRufe}, ${String(kiMaxSuchen)})`);
  ok(!!j3 && String(j3.html).includes(">DIE PERSON<") && String(j3.html).includes("Mandate gefunden") && String(j3.html).includes("Wie er tickt"), "erste Mail an Justin: gleich mit „Die Person“ (gewartet, nicht halb leer)");
  const [z3] = (await sql`SELECT id, ki_status, ki_kosten_cents, ki FROM fiaon_lead_dossier WHERE anlass = 'anfrage' AND anlass_id = ${A3}`) as any[];
  ok(z3?.ki_status === "fertig" && Number(z3?.ki_kosten_cents) > 0 && (typeof z3?.ki === "string" ? JSON.parse(z3.ki) : z3?.ki)?.person?.mandate?.length === 1, `Zeile: Recherche mit Person gespeichert, Kosten gebucht (${z3?.ki_kosten_cents} Cent)`);
  // Kostendeckel je Lead: hat ein Lead schon 3 $ gekostet, ruft der Nachtrag die KI nicht mehr.
  const [z1d] = (await sql`SELECT id FROM fiaon_lead_dossier WHERE anlass = 'anfrage' AND anlass_id = ${A1}`) as any[];
  await sql`UPDATE fiaon_lead_dossier SET ki_status = 'folgt', ki_kosten_cents = ${L.LEAD_KI_DECKEL_JE_LEAD_CENT}, ki_naechster_am = NULL, updated_at = NOW() - INTERVAL '5 minutes' WHERE id = ${z1d.id}`;
  const vorRufe = kiRufe;
  await D.leadDossierLauf();
  const [z1n] = (await sql`SELECT ki_status FROM fiaon_lead_dossier WHERE id = ${z1d.id}`) as any[];
  ok(z1n?.ki_status === "lead_deckel" && kiRufe === vorRufe, `Kostendeckel je Lead: „lead_deckel“, kein weiterer Aufruf (${z1n?.ki_status})`);
  await setze(L.LEAD_DOSSIER_SCHLUESSEL.personAn, "0");
  await setze(L.LEAD_DOSSIER_SCHLUESSEL.kiAn, "0");
  H.hintergrundLageSetzen(null); H.hintergrundSeitenSetzen(null);

  abschnitt("B5 Schalter aus → der Weg vor E-602");
  await setze(FD.LEAD_MAIL_KARTE_SCHLUESSEL, "aus");
  ok(!(await FD.leadMailKarteAn()), "Schalter „aus“ gelesen");
  const A2 = (await G.globalAnfrageAnnehmen({ kontakt: kontakt(2) as any, wunschzeit: null, text: "Prüfanfrage zwei", ip: "198.51.100.62" })).anfrageId;
  gesendet.length = 0;
  gleich((await T.t1Senden(A2)).ergebnis, "gesendet", "T1 (alt) gesendet");
  ok(/^Neuer Lead: /.test(String(gesendet[0]?.betreff)) && !gesendet[0]?.html, "alter Weg: „Neuer Lead: …“, Text im Rahmen");
  await sql`DELETE FROM fiaon_settings WHERE key = ${FD.LEAD_MAIL_KARTE_SCHLUESSEL}`;

  D.dossierVersandSetzen(null); T.leadTaktVersandSetzen(null); LW.leadWegVersandSetzen(null); LP.leadPostMeldungSetzen(null);
  H.hintergrundKiSetzen(null);
  console.log(`\n${fehler ? "✗" : "✓"} A + B: ${geprueft - fehler}/${geprueft} Prüfungen grün.`);
  if (netzRufe.length) { console.log(`  ✗ Netzaufrufe: ${netzRufe.join(", ")}`); fehler++; }
  await sql.end({ timeout: 2 }).catch(() => {});
}
process.exit(fehler ? 1 : 0);
