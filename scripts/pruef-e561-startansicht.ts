// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-561 (09.12.2026): DIE GLOBAL-STARTANSICHT IM OFFICE
//
// Ohne Datenbank, ohne Netz, ohne Schlüssel:
//   A  Wer sieht was: Rollen aus den Einstellungen → Ansichten und eigene Ansicht (nie ein Name, nie eine Nummer im Code)
//   B  Die Leiste in der neuen Ansicht: Global-Räume bleiben, Privat-Räume sind weg (nicht gelöscht), Back Office schlank
//   C  Wo steht ein Lead? Je Block ein Fall — und die Reihenfolge der Dringlichkeit
//   D  Angebote in Körben · E  Back Office: Körbe und die Sätze in einfachen Worten · F  Aufgaben: Global, ohne Doppel
//   G  Helfer: Tage, Satz oben, sichere Ziele, Telefon
//   H  Quelltext: Türen hinter requireAgent, Ansicht schreibt nicht, eine Schreibstelle, Weiche, Schalter, Rundgang
//   I  Wortregeln: kein Partnername, keine echten Namen, keine verbotenen Wörter, Fachwörter erklärt, Texte kurz
//   env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin node_modules/.bin/tsx scripts/pruef-e561-startansicht.ts
// ═══════════════════════════════════════════════════════════════════════════
import { ANRUF_TEXT } from "../shared/fiaon-anrufliste";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

for (const k of ["BREVO_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "AIRWALLEX_API_KEY"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft ohne Schlüssel.`); process.exit(2); }
}
globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

let gut = 0; const rot: string[] = [];
const ok = (bed: unknown, text: string, fund?: unknown) => {
  if (bed) { gut++; console.log(`  ok    ${text}`); } else { rot.push(text); console.log(`  ROT   ${text}${fund !== undefined ? `  →  ${JSON.stringify(fund).slice(0, 500)}` : ""}`); }
};
const gleich = (a: unknown, b: unknown, text: string) => ok(JSON.stringify(a) === JSON.stringify(b), text, { ist: a, soll: b });
const datei = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

const S = await import("../shared/fiaon-global-start");

// ── A ───────────────────────────────────────────────────────────────────────
console.log("\n── A  Wer sieht was");
const keine = { leitung: false, gespraeche: false, vertretung: false, zustaendig: false, backoffice: false };
gleich(S.startAnsichten(keine), { ansichten: [], vorgabe: null }, "ohne Rolle in FIAON Global: keine Ansicht (die bisherige Startseite bleibt, ohne Schalter)");
gleich(S.startAnsichten({ ...keine, backoffice: true }), { ansichten: ["backoffice"], vorgabe: "backoffice" }, "nur Back Office: genau diese eine Ansicht");
gleich(S.startAnsichten({ ...keine, zustaendig: true }), { ansichten: ["vertrieb"], vorgabe: "vertrieb" }, "nur zuständige Person: Vertrieb");
gleich(S.startAnsichten({ ...keine, gespraeche: true }), { ansichten: ["gespraeche"], vorgabe: "gespraeche" }, "nur Gesprächsperson: Gespräche");
gleich(S.startAnsichten({ ...keine, vertretung: true }), { ansichten: ["gespraeche"], vorgabe: "gespraeche" }, "nur Vertretung: Gespräche");
gleich(S.startAnsichten({ ...keine, leitung: true }), { ansichten: ["vertrieb", "gespraeche", "backoffice"], vorgabe: "vertrieb" }, "Leitung ohne Einstellung: alle drei, eigene = Vertrieb");
gleich(S.startAnsichten({ ...keine, leitung: true, zustaendig: true }).vorgabe, "vertrieb", "Leitung + zuständig: eigene = Vertrieb");
gleich(S.startAnsichten({ ...keine, leitung: true, gespraeche: true, vertretung: true }).vorgabe, "gespraeche", "Leitung + Gespräche: eigene = Gespräche");
gleich(S.startAnsichten({ ...keine, gespraeche: true, zustaendig: true, backoffice: true }).vorgabe, "gespraeche", "mehrere Rollen: Gespräche (feste Uhrzeit) zuerst");
gleich(S.startAnsichten({ ...keine, zustaendig: true, backoffice: true }), { ansichten: ["vertrieb", "backoffice"], vorgabe: "backoffice" }, "zuständig + Back Office: beide Ansichten, eigene = Back Office");
ok(!S.startAnsichten({ ...keine, backoffice: true }).ansichten.includes("gespraeche") && !S.startAnsichten({ ...keine, backoffice: true }).ansichten.includes("vertrieb"), "Back Office allein sieht weder Vertrieb noch Gespräche");
gleich([S.startAnsichtLesen("vertrieb"), S.startAnsichtLesen("chef"), S.startAnsichtLesen(null), S.startAnsichtLesen("")], ["vertrieb", null, null, null], "nur die drei bekannten Ansichten werden gelesen");
gleich(S.START_ALT_FLAG, "office_ansicht_alt", "Merker je Konto heißt office_ansicht_alt (fiaon_agent_flags)");
gleich([S.startArbeitszeitenPflicht("gespraeche"), S.startArbeitszeitenPflicht("vertrieb"), S.startArbeitszeitenPflicht("backoffice"), S.startArbeitszeitenPflicht(null)], [true, false, false, false], "Fenster „Verfügbarkeit fehlt“ nur für die Gesprächsperson");

// ── B ───────────────────────────────────────────────────────────────────────
console.log("\n── B  Die Leiste in der neuen Ansicht");
const shell = datei("client/src/pages/agent/OfficeShell.tsx");
const raeume = Array.from(shell.matchAll(/\{ href: "(\/agent\/[a-z-]+)", label: "([^"]+)"/g)).map((m) => ({ href: m[1], label: m[2] }));
ok(raeume.length >= 20, `OfficeShell kennt ${raeume.length} Räume (gelesen aus RAEUME)`);
const PRIVAT = ["/agent/pipeline", "/agent/onboarding", "/agent/bestand", "/agent/collections", "/agent/tagesbericht", "/agent/anliegen", "/agent/tools", "/agent/assistent", "/agent/kundenbereich-neu", "/agent/gehalt"];
const alle3: any[] = ["vertrieb", "gespraeche", "backoffice"];
for (const h of PRIVAT) ok(raeume.some((r) => r.href === h) && !S.startRaumSichtbar(h, alle3), `${h}: in der neuen Ansicht nicht in der Leiste (auch für die Leitung)`);
for (const h of ["/agent/start", "/agent/aufgaben", "/agent/flur", "/agent/updates", "/agent/academy", "/agent/wallet", "/agent/more", "/agent/global", "/agent/backoffice", "/agent/vertrieb"]) {
  ok(raeume.some((r) => r.href === h) && S.startRaumSichtbar(h, ["backoffice"]), `${h}: für jede Global-Rolle in der Leiste`);
}
for (const h of ["/agent/firmen", "/agent/kalender", "/agent/whatsapp", "/agent/arbeitszeiten"]) {
  ok(raeume.some((r) => r.href === h) && S.startRaumSichtbar(h, ["vertrieb"]) && S.startRaumSichtbar(h, ["gespraeche"]) && !S.startRaumSichtbar(h, ["backoffice"]), `${h}: für Vertrieb und Gespräche, nicht für das reine Back Office`);
}
const unbekannt = raeume.filter((r) => !PRIVAT.includes(r.href) && !S.START_RAEUME_ALLE.includes(r.href) && !S.START_RAEUME_VERTRIEB.includes(r.href));
gleich(unbekannt, [], "jeder Raum der Leiste ist eingeordnet (neu = sichtbar, oder Privat = nur alte Ansicht) — ein neuer Raum fällt hier auf");
const sichtbarBo = raeume.filter((r) => S.startRaumSichtbar(r.href, ["backoffice"])).length;
ok(sichtbarBo <= 10, `Back Office: höchstens 10 Räume in der Leiste (vorher bis zu ${raeume.length})`, sichtbarBo);

// ── C ───────────────────────────────────────────────────────────────────────
console.log("\n── C  Wo steht ein Lead?");
const jetzt = new Date("2026-12-09T09:00:00Z"); // 10:00 Berlin
const heute = "2026-12-09";
const lead = (x: Partial<import("../shared/fiaon-global-start").LeadLage> = {}): import("../shared/fiaon-global-start").LeadLage => ({
  firmaId: 1, status: "in_arbeit", anrufe: 0, erreicht: false, letzterAnruf: null, wiedervorlage: null, rueckrufUm: null, nachricht: null,
  reaktionAm: null, termin: null, hatAngebot: false, hatAuftrag: false, wunsch: null, abgesagt: false, selbst: false, eingangAm: "2026-12-08T23:13:00Z", ...x,
});
const b = (x: Partial<import("../shared/fiaon-global-start").LeadLage>) => S.leadEinordnen(lead(x), jetzt, heute).block;
gleich(b({}), "neu", "nie angerufen → neu");
gleich(S.leadEinordnen(lead({ eingangAm: "2026-12-09T07:00:00Z" }), jetzt, heute).marke, "neu", "heute gemeldet → Marke „neu“");
gleich(S.leadEinordnen(lead({ eingangAm: "2026-12-05T06:03:00Z" }), jetzt, heute).marke, "4 Tage", "vor vier Tagen gemeldet → Marke „4 Tage“ (rot)");
gleich(b({ anrufe: 2, letzterAnruf: { ergebnis: "nicht_erreicht", am: "2026-12-04T10:00:00Z" }, wiedervorlage: "2026-12-06" }), "nachfassen", "zweimal nicht erreicht, Wiedervorlage fällig → nachfassen");
gleich(b({ anrufe: 2, letzterAnruf: { ergebnis: "nicht_erreicht", am: "2026-12-08T10:00:00Z" }, wiedervorlage: "2026-12-10" }), "spaeter", "Wiedervorlage morgen → später (nicht in der Arbeit von heute)");
gleich(b({ anrufe: 7, letzterAnruf: { ergebnis: "nicht_erreicht", am: "2026-12-04T10:00:00Z" } }), "ruhen", "sieben Versuche, nie erreicht → ruht");
gleich(b({ anrufe: 9, erreicht: true, letzterAnruf: { ergebnis: "nicht_erreicht", am: "2026-12-04T10:00:00Z" } }), "nachfassen", "viele Versuche, aber schon einmal erreicht → ruht NICHT");
gleich(S.LEAD_VERSUCHE_HOECHSTENS, 7, "Grenze: 7 Versuche (Vertriebsplan 08.12.)");
gleich(b({ anrufe: 1, erreicht: true, letzterAnruf: { ergebnis: "erreicht_interesse", am: "2026-12-08T10:00:00Z" } }), "nachfassen", "Interesse am Telefon, kein Termin → nachfassen („Termin?“)");
gleich(S.leadEinordnen(lead({ anrufe: 1, erreicht: true, letzterAnruf: { ergebnis: "erreicht_interesse", am: "2026-12-08T10:00:00Z" } }), jetzt, heute).marke, "Termin?", "… mit der Marke „Termin?“");
const wa = { am: "2026-12-07T13:55:00Z", kanal: "whatsapp" as const, text: "Mich hat keiner angerufen" };
gleich(b({ anrufe: 1, letzterAnruf: { ergebnis: "nicht_erreicht", am: "2026-12-04T10:00:00Z" }, nachricht: wa, reaktionAm: "2026-12-04T10:00:00Z" }), "wartet", "hat nach unserem letzten Anruf geschrieben → wartet");
gleich(b({ anrufe: 2, letzterAnruf: { ergebnis: "nicht_erreicht", am: "2026-12-08T10:00:00Z" }, nachricht: wa, reaktionAm: "2026-12-08T10:00:00Z", wiedervorlage: "2026-12-07" }), "nachfassen", "wir haben NACH seiner Nachricht angerufen → wartet nicht mehr");
ok(/WhatsApp/.test(S.leadEinordnen(lead({ nachricht: wa }), jetzt, heute).grund) && /„Mich hat keiner angerufen“/.test(S.leadEinordnen(lead({ nachricht: wa }), jetzt, heute).grund), "der Satz nennt Kanal und seine Worte");
gleich(b({ anrufe: 1, erreicht: true, letzterAnruf: { ergebnis: "erreicht_interesse", am: "2026-12-07T10:00:00Z" }, rueckrufUm: "2026-12-09T09:00:00Z", wiedervorlage: "2026-12-09" }), "rueckruf", "Rückruf heute 10:00 → Rückruf");
gleich(b({ anrufe: 1, erreicht: true, letzterAnruf: { ergebnis: "erreicht_interesse", am: "2026-12-07T10:00:00Z" }, rueckrufUm: "2026-12-12T09:00:00Z", wiedervorlage: "2026-12-12" }), "spaeter", "Rückruf am Samstag → später");
const termin = (status: string, beginn: string) => ({ id: 5, beginn, status, bei: "Kollegin" });
gleich(b({ anrufe: 1, erreicht: true, termin: termin("gebucht", "2026-12-09T16:00:00Z") }), "termin_steht", "Gespräch heute Nachmittag gebucht → steht");
gleich(b({ anrufe: 1, erreicht: true, termin: termin("gebucht", "2026-12-09T08:40:00Z") }), "termin_steht", "Gespräch vor 20 Minuten begonnen → läuft noch (kein „Ergebnis fehlt“)");
gleich(b({ anrufe: 1, erreicht: true, termin: termin("gebucht", "2026-12-08T16:00:00Z") }), "ergebnis_fehlt", "Gespräch war gestern, noch „gebucht“ → Ergebnis fehlt");
gleich(b({ anrufe: 1, erreicht: true, termin: termin("erledigt", "2026-12-08T16:00:00Z") }), "ohne_angebot", "Gespräch geführt, kein Angebot → ohne Angebot");
gleich(b({ anrufe: 1, erreicht: true, termin: termin("verpasst", "2026-12-04T08:00:00Z") }), "geplatzt", "Gespräch fand nicht statt → geplatzt");
gleich(b({ anrufe: 1, erreicht: true, termin: termin("abgesagt", "2026-12-03T08:00:00Z") }), "geplatzt", "Gespräch abgesagt → geplatzt");
gleich(b({ anrufe: 3, erreicht: true, termin: termin("verpasst", "2026-12-04T08:00:00Z"), wiedervorlage: "2026-12-11" }), "spaeter", "geplatzt, aber Wiedervorlage am Freitag → später");
gleich(b({ termin: termin("erledigt", "2026-12-08T16:00:00Z"), hatAngebot: true }), "angebot", "hat ein Angebot → liegt bei der Gesprächsperson");
gleich(b({ hatAngebot: true, hatAuftrag: true }), "kunde", "hat einen Auftrag → Kunde (schlägt alles)");
gleich(b({ status: "kein_interesse" }), "aus", "kein Interesse → aus");
gleich(b({ abgesagt: true }), "nicht_anrufen", "schriftlich abgesagt → nicht anrufen");
gleich(b({ wunsch: "mail" }), "nicht_anrufen", "möchte es per E-Mail → nicht anrufen");
gleich(b({ wunsch: "mail", anrufe: 1, erreicht: true, letzterAnruf: { ergebnis: "erreicht_interesse", am: "2026-12-07T10:00:00Z" } }), "nachfassen", "E-Mail gewünscht, aber schon am Telefon erreicht → normal weiter");
gleich(b({ wunsch: "whatsapp" }), "neu", "spricht auf WhatsApp, noch ohne Termin → bleibt beim Vertrieb (bitte anrufen)");
gleich(b({ selbst: true }), "nicht_anrufen", "Justin ruft selbst an → nicht anrufen");
gleich(b({ nachricht: wa, termin: termin("gebucht", "2026-12-09T16:00:00Z") }), "termin_steht", "hat geschrieben UND hat heute ein Gespräch → bleibt beim Termin (mit Hinweis)");
ok(/bitte kurz antworten/.test(S.leadEinordnen(lead({ nachricht: wa, termin: termin("gebucht", "2026-12-09T16:00:00Z") }), jetzt, heute).grund), "… und der Satz bittet um eine kurze Antwort");
gleich(b({ status: "termin" }), "neu", "Karte auf „Termin“, aber kein Termin im Kalender → zurück in die Arbeit (nie still verschwunden)");
// E-692 (31.12.2026), vorher → nachher: jeder neue Lead stand zum Anrufen da → zuerst seine Prüfung per E-Mail und WhatsApp.
const laeuft = { bis: "2026-12-30", vorbereitung: false, hilfe: false };
gleich([b({ pruefung: laeuft }), S.leadEinordnen(lead({ pruefung: laeuft }), jetzt, heute).grund], ["pruefung", "Prüfung läuft: E-Mail und WhatsApp bis 30.12."], "E-692: seine Prüfung läuft → ruhige Gruppe, der Satz sagt bis wann");
gleich([b({ pruefung: null }), b({ pruefung: { ...laeuft, hilfe: true } })], ["neu", "neu"], "E-692 Gegenprobe: ohne laufende Prüfung oder mit wartender Aufgabe → bleibt bei den neuen Leads");
gleich([b({ pruefung: laeuft, hatAngebot: true }), b({ hatAngebot: true }), b({ pruefung: laeuft, hatAngebot: true, nachricht: wa })], ["pruefung", "angebot", "angebot"], "E-692: läuft die Prüfung hinter dem Angebot noch → ruhig; sonst (oder wenn er schreibt) wie bisher beim Angebot");
gleich([b({ pruefung: laeuft, nachricht: wa }), b({ pruefung: laeuft, rueckrufUm: "2026-12-09T08:00:00Z" }), b({ pruefung: laeuft, termin: termin("gebucht", "2026-12-09T16:00:00Z") })], ["wartet", "rueckruf", "termin_steht"], "E-692: Nachricht, fälliger Rückruf und gebuchtes Gespräch gehen vor");
gleich([b({ pruefung: laeuft, termin: termin("abgesagt", "2026-12-03T08:00:00Z") }), b({ pruefung: laeuft, anrufe: 3, erreicht: false }), b({ pruefung: laeuft, wiedervorlage: "2026-12-01" })], ["pruefung", "pruefung", "pruefung"], "E-692: Absage, alte Versuche und alte Wiedervorlage bringen ihn nicht zurück, solange die Prüfung läuft");
gleich([b({ pruefung: laeuft, hatAuftrag: true }), b({ pruefung: laeuft, status: "kein_interesse" }), b({ pruefung: laeuft, abgesagt: true })], ["kunde", "aus", "nicht_anrufen"], "E-692: Kunde, kein Interesse und schriftliche Absage bleiben, wie sie sind");
const rufWunsch = { am: "2026-12-09T07:30:00Z", zeit: "ab 17 Uhr" };
gleich([b({ rufWunsch }), b({ rufWunsch, pruefung: laeuft }), b({ rufWunsch, hatAngebot: true }), b({ rufWunsch, wiedervorlage: "2026-12-20" })], ["rueckruf", "rueckruf", "rueckruf", "rueckruf"], "E-692: er bittet um einen Anruf → oben bei „Warten auf dich“, egal wie weit er ist");
gleich(S.leadEinordnen(lead({ rufWunsch }), jetzt, heute).grund, "Möchte angerufen werden (heute, 08:30) – am liebsten: ab 17 Uhr.", "… und der Satz nennt seine Wunschzeit");
ok(/Seine Prüfung ist abgelaufen/.test(S.leadEinordnen(lead({ pruefungVorbei: true }), jetzt, heute).grund) && b({ pruefungVorbei: true }) === "neu", "E-692: Prüfung ungestartet abgelaufen → er steht wieder da, mit Hinweis");
gleich(S.VERTRIEB_ARBEIT, ["wartet", "rueckruf", "neu", "geplatzt", "nachfassen"], "Reihenfolge des Tages im Vertrieb");
const alleBloecke = new Set(["wartet", "rueckruf", "pruefung" /* E-692 */, "neu", "geplatzt", "nachfassen", "spaeter", "ruhen", "nicht_anrufen", "termin_steht", "ergebnis_fehlt", "ohne_angebot", "angebot", "kunde", "aus"]);
ok([{}, { anrufe: 3 }, { hatAuftrag: true }, { abgesagt: true }, { termin: termin("gebucht", "2027-01-01T10:00:00Z") }].every((x) => alleBloecke.has(b(x as any))), "jeder Lead landet in genau einem bekannten Block");
// E-576 (17.12.2026), vorher → nachher: „Österreich-Hinweis aus Land oder Vorwahl (E-488)“ und „Österreich: nur den Termin vereinbaren –
// nichts zu Kapital, Konto oder Karte“ → kein Länder-Hinweis mehr (Justin 16.12.: „Österreich FMA Regel löschen und behandeln wie jeden
// Klienten“). Es bleibt nur „Hat auf Englisch angefragt.“ — auch bei einem Lead aus Österreich.
gleich([S.leadAchtung({ land: "AT" }), S.leadAchtung({ telefon: "+43 660 1234567" }), S.leadAchtung({ land: "Österreich" }), S.leadAchtung({ email: "info@firma.at" }), S.leadAchtung({ land: "DE", telefon: "+49 151 1" })],
  [null, null, null, null, null], "E-576: kein Österreich-Hinweis mehr (Land, Vorwahl oder Mail-Endung .at) — Österreich wie Deutschland");
ok(!/Österreich|Kapital|Konto|Karte/.test(String(S.leadAchtung({ land: "AT", telefon: "+43 660 1234567", email: "info@firma.at", englisch: true }))), "E-576: auch zusammen mit Englisch kein Wort zu Österreich, Kapital, Konto oder Karte");
gleich([S.leadAchtung({ englisch: true }), S.leadAchtung({ land: "AT", englisch: true })], ["Hat auf Englisch angefragt.", "Hat auf Englisch angefragt."], "Anfrage auf Englisch steht in der Zeile (auch bei einem Lead aus Österreich)");
gleich(S.leadZusatz([{ schluessel: "kapitalrahmen_ziel", frage: "Welchen Kapitalrahmen planen Sie als Ziel?", antwort: "100.000 $ – 250.000 $" }, { schluessel: "wann_starten", frage: "Wann möchten Sie starten?", antwort: "So bald wie möglich" }], "10-16 Uhr"),
  "Rahmen: 100.000 $ – 250.000 $ · Start: So bald wie möglich · Erreichbar: 10-16 Uhr", "die leise Zeile: Rahmen, Start, Erreichbarkeit aus dem Formular");
gleich(S.leadZusatz([], null), null, "ohne Formular-Antworten keine leere Zeile");

// ── D ───────────────────────────────────────────────────────────────────────
console.log("\n── D  Angebote in Körben");
gleich(S.angebotKorb({ status: "offen", gueltigBis: "2026-12-14" }, heute), "nachfassen", "offen und gültig → nachfassen");
gleich(S.angebotKorb({ status: "offen", gueltigBis: "2026-12-09" }, heute), "nachfassen", "läuft heute ab → noch nachfassen");
gleich(S.angebotKorb({ status: "offen", gueltigBis: "2026-12-08" }, heute), "abgelaufen", "gestern abgelaufen → abgelaufen");
gleich(S.angebotKorb({ status: "offen", gueltigBis: "2026-12-01", zurPruefung: true }, heute), "bei_justin", "zur Prüfung eingereicht → liegt bei Justin (läuft nicht ab)");
gleich(S.angebotKorb({ status: "eingereicht", gueltigBis: "2026-12-14" }, heute), "bei_justin", "unterschrieben (Prüfvorbehalt) → liegt bei Justin");
gleich(S.angebotKorb({ status: "angenommen", gueltigBis: null, auftragStatus: "offen" }, heute), "zahlung_offen", "angenommen, Auftrag unbezahlt → Anruf 2");
gleich([S.angebotKorb({ status: "angenommen", gueltigBis: null, auftragStatus: "gestartet" }, heute), S.angebotKorb({ status: "angenommen", gueltigBis: null }, heute), S.angebotKorb({ status: "zurueckgezogen", gueltigBis: null }, heute)], [null, null, null], "bezahlt, ohne Auftrag, zurückgezogen → kein Korb");

// ── E ───────────────────────────────────────────────────────────────────────
console.log("\n── E  Back Office");
const bo = (x: Partial<import("../shared/fiaon-global-start").BackofficeEin> = {}): import("../shared/fiaon-global-start").BackofficeEin => ({
  ref: "R1", firma: "MUSTER TRADING LLC", kunde: "Max Muster", bezahltAm: "2026-12-07T10:00:00Z", stationen: [], offenBeiUns: [], naechsterSchritt: null, naechsteFrist: null,
  meineAufgaben: [], gruendungOffen: false, uebernahme: false, startAb: null, aktenLink: "/agent/global/R1", gruendungLink: "/agent/global/R1?reiter=gruendung",
  fehlendeUnterlagen: [], wartetAufUnterschrift: [], ...x,
});
gleich(S.backofficeKorb(bo({ gruendungOffen: true, offenBeiUns: [{ k: "name", titel: "Name geprüft", nachhalten: false }] })), "bestellen", "bezahlt, nicht bestellt → bestellen (vor allem anderen)");
gleich(S.backofficeKorb(bo({ gruendungOffen: true, startAb: "2026-12-20" })), "laeuft", "Start wartet (Widerrufsfrist) → nichts bestellen, auch wenn die Gründung offen ist");
ok(/bis dahin nichts bestellen/.test(S.backofficeLaeuftSatz(bo({ startAb: "2026-12-20" }), heute)), "… und der Satz sagt es");
gleich(S.backofficeKorb(bo({ offenBeiUns: [{ k: "ein", titel: "EIN der Gesellschaft", nachhalten: false }] })), "bei_mir", "eine Back-Office-Station wartet → bei mir");
gleich(S.backofficeKorb(bo({ meineAufgaben: [{ id: 1, titel: "Eintragung prüfen", faelligAm: "2026-12-12", link: null }] })), "bei_mir", "eine eigene Aufgabe zur Akte → bei mir");
gleich(S.backofficeKorb(bo({ fehlendeUnterlagen: ["Reisepass"] })), "kunde", "nur eine Unterlage des Kunden fehlt → Kunde");
gleich(S.backofficeKorb(bo({ wartetAufUnterschrift: ["Operating Agreement"] })), "kunde", "Unterschrift des Kunden fehlt → Kunde");
gleich(S.backofficeKorb(bo()), "laeuft", "nichts offen → läuft");
ok(/US-Steuerbehörde/.test(S.backofficeLaeuftSatz(bo({ stationen: [{ k: "ein", s: "beantragt", titel: "EIN", backoffice: true }] }), heute)), "EIN beantragt → „Wartet auf die US-Steuerbehörde“");
ok(/Übernahme/.test(S.backofficeLaeuftSatz(bo({ uebernahme: true }), heute)), "Übernahme → „hier wird nichts gegründet“");
for (const k of ["name", "articles", "eingetragen", "agent", "adresse", "ein", "vorgesellschaft"]) ok(S.BACKOFFICE_SCHRITT[k]?.tun.length > 20 && S.BACKOFFICE_SCHRITT[k]?.wartet.length > 10, `Station „${k}“ hat ihren Satz (tun + wartet)`);
const BF = await import("../shared/fiaon-global-backoffice");
gleich(Object.keys(S.BACKOFFICE_SCHRITT).sort(), [...BF.BACKOFFICE_STATIONEN].sort(), "die Sätze decken genau die Back-Office-Stationen (E-554) ab");
ok(/über 14 Tage/.test(S.backofficeTun("eingetragen", true)) && /über 13 Wochen/.test(S.backofficeTun("ein", true)), "nachhalten: eigene Sätze mit der üblichen Zeit (14 Tage, 13 Wochen — wie BACKOFFICE_NACHHALTEN)");
gleich([BF.BACKOFFICE_NACHHALTEN.eingetragen.tage, BF.BACKOFFICE_NACHHALTEN.ein.tage], [14, 91], "… und die Zeiten stimmen mit der Regel überein");
ok(/in der Akte/i.test(S.backofficeTun("unbekannt", false)), "unbekannte Station: ruhiger Rückfall, kein Absturz");

// ── F ───────────────────────────────────────────────────────────────────────
console.log("\n── F  Aufgaben");
const a = (schluessel: string | null, quelle: string | null) => ({ schluessel, quelle });
for (const [s, q] of [["global-anfrage:171", "meta"], ["global:vertrieb-0812:z-150", "global"], ["global:FIAON-X1:gruendung-bestellen", "global"], ["global:schulung-0812:leitfaden", "global"], ["koop-empfehlung-anruf:4", "global"], ["global-ergebnis:880", "global"], [null, "global"]] as const) ok(S.aufgabeIstGlobal(a(s, q)), `Global-Aufgabe: ${s ?? "(ohne Schlüssel, Quelle global)"}`);
for (const [s, q] of [["postmeister:123:aufgabe", "postmeister"], ["antrag:ABC:a-klaeren", "antrag"], ["abo:XYZ:rate", "abo"], ["app-brief:12", "kundenbereich"], ["bewerbung:7", "website"], ["wa-49-privat-1-2-3", "mara-whatsapp"], ["unterlagen-eingang:5", "bestellung"]] as const) ok(!S.aufgabeIstGlobal(a(s, q)), `Privat-Aufgabe bleibt unter Tasks: ${s}`);
for (const s of ["global-anfrage:171", "global-rueckruf:171", "global-antwort:171", "global-ergebnis:880", "global-termin:880"]) {
  ok(S.aufgabeIstDoppelt(a(s, "global"), "vertrieb") && S.aufgabeIstDoppelt(a(s, "global"), "gespraeche") && !S.aufgabeIstDoppelt(a(s, "global"), "backoffice"), `${s}: steht als Zeile in Vertrieb/Gespräche, nicht doppelt als Aufgabe`);
}
ok(S.aufgabeIstDoppelt(a("global:FIAON-X1:gruendung-bestellen", "global"), "backoffice") && !S.aufgabeIstDoppelt(a("global:FIAON-X1:gruendung-bestellen", "global"), "vertrieb"), "„Gründung bestellen“: im Back Office der erste Block, nicht doppelt");
ok(!S.aufgabeIstDoppelt(a("global:vertrieb-0812:z-150", "global"), "vertrieb") && !S.aufgabeIstDoppelt(a("global:schulung-0812:leitfaden", "global"), "backoffice"), "eigene Aufgaben und Team-PDFs bleiben sichtbar");
gleich(S.aufgabenOrdnen([{ id: 3, faelligAm: null }, { id: 2, faelligAm: "2026-12-09" }, { id: 1, faelligAm: "2026-11-18" }, { id: 4, faelligAm: "2026-12-09", prioritaet: 1 }]).map((x) => x.id), [4, 1, 2, 3], "Reihenfolge: Vorrang, dann überfällig, heute, ohne Datum zuletzt");

// ── G ───────────────────────────────────────────────────────────────────────
console.log("\n── G  Helfer");
gleich([S.startTagWort("2026-12-09", heute), S.startTagWort("2026-12-10", heute), S.startTagWort("2026-12-08", heute), S.startTagWort("2026-12-14", heute), S.startTagWort("2026-11-26", heute)], ["heute", "morgen", "gestern", "Mo., 14.12.", "Do., 26.11."], "Tage in Worten");
gleich([S.startBerlinTag("2026-12-08T23:30:00Z"), S.startUhr("2026-12-08T23:30:00Z")], ["2026-12-09", "00:30"], "Berliner Tag und Uhr (nicht die Uhr des Geräts)");
gleich([S.startTagPlus("2026-12-31", 1), S.startTageZwischen("2026-12-09", "2026-12-14"), S.startTageZwischen("2026-10-24", "2026-10-26")], ["2027-01-01", 5, 2], "Tage rechnen (Jahreswechsel, Zeitumstellung)");
gleich(S.startSatz([[8, "wartet auf dich", "warten auf dich"], [0, "neuer Lead", "neue Leads"], [1, "geplatzter Termin", "geplatzte Termine"]], "nichts"), "Heute: 8 warten auf dich und 1 geplatzter Termin.", "der Satz oben: nur was da ist, Einzahl/Mehrzahl");
gleich(S.startSatz([[0, "a", "b"]], "Alles angerufen. Stark."), "Alles angerufen. Stark.", "der Satz oben, wenn nichts dran ist");
gleich([S.startZielSicher("/agent/firmen?firma=12"), S.startZielSicher("/agent/global/FIAON-AB12?reiter=gruendung"), S.startZielSicher("/api/fiaon/agent/team-datei/7")], ["/agent/firmen?firma=12", "/agent/global/FIAON-AB12?reiter=gruendung", "/api/fiaon/agent/team-datei/7"], "sichere Ziele: Office-Wege und Team-PDF");
gleich([S.startZielSicher("https://evil.example/x"), S.startZielSicher("javascript:alert(1)"), S.startZielSicher("//evil.example"), S.startZielSicher("/api/fiaon/admin/x"), S.startZielSicher("/agent/x\"><script>"), S.startZielSicher("/api/fiaon/agent/team-datei/0"), S.startZielSicher(null)], [null, null, null, null, null, null, null], "fremde Links, Skripte, Verwaltungs-Wege → kein Link");
gleich([S.startTelLink("+49 151 23456789"), S.startTelLink("0151/234 567-89"), S.startTelLink("abc"), S.startTelLink(""), S.startTelLink("12 34"), S.startTelLink("+49+151 99")], ["tel:+4915123456789", "tel:015123456789", null, null, null, "tel:+4915199"], "Telefon-Link nur aus Ziffern (und einem führenden +), zu kurze Nummern nie");

// ── H ───────────────────────────────────────────────────────────────────────
console.log("\n── H  Quelltext");
const route = datei("server/routes/fiaon-global-start.ts");
const lib = datei("server/lib/fiaon-global-start.ts");
const seite = datei("client/src/pages/agent/global-start.tsx");
const tisch = datei("client/src/pages/agent/schreibtisch.tsx");
for (const [m, p] of [["get", "/agent/global/start/ich"], ["get", "/agent/global/start"], ["post", "/agent/global/start/ansicht"]]) {
  ok(new RegExp(`router\\.${m}\\("${p.replace(/\//g, "\\/")}", requireAgent,`).test(route), `${m.toUpperCase()} ${p} hängt hinter requireAgent`);
}
ok(/start\/ansicht[\s\S]{0,200}req\.agent\?\.ansicht\)[\s\S]{0,60}403/.test(route), "Wahl speichern: in der Ansichts-Sitzung gesperrt");
ok(/typeof req\.body\?\.alt !== "boolean"/.test(route), "Wahl speichern: nur true/false");
ok(/!ich\.ansichten\.includes\(wunsch\)\) return res\.status\(403\)/.test(route), "eine fremde Ansicht (nicht in den eigenen) gibt 403");
ok(/chef: !ansicht && !!readChef\(req\), adminCode: !ansicht && hasAdminCode\(req\)/.test(route), "in der Ansichts-Sitzung zählen Chef-Token und Verwaltungs-Code nicht");
ok(/startAltSetzen\(req\.agent!\.id, req\.body\.alt\)/.test(route), "die Wahl gilt immer für das EIGENE Konto (nie eine Nummer aus der Anfrage)");
ok(/routes\/fiaon-global-start'\);\s*\n\s*app\.use\('\/api\/fiaon', fiaonGlobalStartRoutes\.default\)/.test(datei("server/routes.ts")), "die Türen sind eingehängt (server/routes.ts)");
const schreibt = lib.match(/\b(INSERT INTO|UPDATE|DELETE FROM)\b[^\n]*/g) ?? [];
ok(schreibt.length === 2 && /^INSERT INTO fiaon_agent_flags/.test(schreibt[0]) && /^UPDATE SET wert = EXCLUDED\.wert/.test(schreibt[1]), "EINE Schreibstelle im Datenbank-Teil: der Merker in fiaon_agent_flags (INSERT … ON CONFLICT DO UPDATE)", schreibt);
ok(!/betrag|cents|amount_due|preis/i.test(lib.replace(/\/\/[^\n]*/g, "")), "Datenbank-Teil: keine Beträge in dieser Ansicht");
ok(/globalAngeboteZugriff\(officeWer, \{ istEingestellt: s\.zustaendigEingestellt === id \}\)/.test(lib) && (lib.match(/if \(ich\.darfAngebote\)/g) ?? []).length === 2, "Angebots-Blöcke nur mit der Regel der Seite „Offene Angebote“ (E-554) — in beiden Ansichten");
ok(/darfBackoffice: globalBackofficeSeite\(officeWer\)/.test(lib) && /globalBackofficeDarfDokumentArt\(u\.art\)/.test(lib), "Back Office: Regel der Seite (E-554), gesperrte Dokumentarten bleiben draußen");
ok(/ROLLEN_MERKER_MS = 60_000/.test(lib), "Rollen 60 s gemerkt");
ok(!/(agent_?id|agentId|zustaendig_agent_id)\s*(===?|=)\s*\d/i.test(lib + route + seite) && !/IN \(\s*\d/.test(lib), "keine fest eingetragene Mitarbeiter-Nummer");
ok(/if \(start\.stand === "laedt"\) return <StartLaedt \/>;\s*\n\s*if \(start\.stand === "global"\) return <GlobalStart \/>;\s*\n\s*return <SchreibtischInnen \/>;/.test(tisch), "Weiche auf /agent/start: lädt → neue Ansicht → sonst der bisherige Schreibtisch");
ok(/<AltBalken \/>/.test(tisch) && /RUNDGANG_ALT_SCHALTER/.test(tisch), "alte Ansicht: Balken mit dem Weg zurück + Rundgang-Schritt dazu");
ok(/start\.stand !== "global" \|\| startRaumSichtbar\(r\.href, start\.ansichten\)/.test(shell), "Leiste: in der neuen Ansicht nur die Global-Räume");
ok((shell.match(/<AnsichtSchalter/g) ?? []).length === 2, "Schalter in der Leiste (Rechner) und in der Schublade (Handy)");
ok(/const hatGlobalRolle = start\.stand === "global" \|\| start\.stand === "alt";/.test(shell) && /const planPflicht = !hatGlobalRolle \|\| startArbeitszeitenPflicht\(start\.vorgabe\)/.test(shell) && /if \(!planFehlt \|\| !planPflicht/.test(shell), "Fenster „Verfügbarkeit fehlt“ hängt an der Rolle (neue UND alte Ansicht), nicht am Schalter");
ok(/data-fiaon="gs-schalter"/.test(seite) && /aria-pressed=\{start\.stand === "global"\}/.test(seite) && /aria-pressed=\{start\.stand === "alt"\}/.test(seite), "Schalter auf der Seite: zwei Knöpfe, der aktive ist gedrückt");
ok(/\/agent\/termine\/\$\{terminId\}\/ergebnis/.test(seite) && /\/agent\/global\/angebote\/\$\{angebotId\}\/kontakt/.test(seite), "Ergebnisse nehmen die bestehenden Wege (Kalender, Offene Angebote)");
ok(/const aktion = nurLesen \? null : z\.aktion/.test(seite), "in der Ansichts-Sitzung gibt es keinen Ergebnis-Knopf");
ok(/startZielSicher\(ziel\)/.test(seite) && !/dangerouslySetInnerHTML/.test(seite), "Ziele aus der Antwort nur über startZielSicher, kein rohes HTML");
// Die alte Startseite hat einen eigenen Zustand „start“ (ihre Zahlen). Die Ansicht aus der Hülle darf ihn nie überdecken —
// sonst bliebe die alte Ansicht leer.
ok(/const \{[^}]*\bstart: ansicht\b[^}]*\} = useOffice\(\);/.test(tisch) && /const \[start, setStart\] = useState/.test(tisch), "alte Startseite: ihr Zustand „start“ bleibt, die Ansicht heißt dort „ansicht“");
// Kein stilles Schlucken: Lässt sich ein Teil der Leads nicht lesen, steht er in „luecken“ und im Protokoll.
const leadsTeil = lib.slice(lib.indexOf("export async function leadsLesen"), lib.indexOf("function karteLesend"));
ok(leadsTeil.length > 500 && !/\.catch\(\(\) => \[\]\)/.test(leadsTeil) && (leadsTeil.match(/\.catch\(fehlt\("/g) ?? []).length >= 7, "Leads: jeder Teil, der sich nicht lesen lässt, wird beim Namen gemeldet (kein stilles „leer“)");
ok(/leadsLesen\(jetzt, sqlPool, luecken\)/.test(lib) && (lib.match(/leadsLesen\(jetzt, sqlPool, luecken\)/g) ?? []).length === 2, "beide Lead-Ansichten reichen ihre Lücken-Liste hinein");
ok(/daten\.luecken\.length > 0/.test(seite) && /START_TEXT\.luecke/.test(seite), "die Seite zeigt Lücken an");
ok(/const gemeldetOben = /.test(seite) && /data-fiaon="gs-gemeldet"/.test(seite), "Rückmeldung nach dem Speichern bleibt stehen, auch wenn die Zeile verschwindet");
ok(/schonGezeigt\.has\(a\.id\)/.test(lib) && /aufgabenBlock\(agentId, "backoffice", heute, unterAkte\)/.test(lib), "Back Office: Aufgaben, die schon unter ihrer Firma stehen, nicht noch einmal unten");
ok(/\? "prüfen" : "zu tun"/.test(lib), "Back Office: Marke „zu tun“ statt „offen“");
gleich(S.VERTRIEB_BLOCK.nachfassen.titel, "Nachfassen – noch kein Termin", "Vertrieb: der Nachfass-Block sagt, worum es geht");
const rg = await import("../client/src/pages/agent/rundgang-global-start");
for (const an of S.START_ANSICHTEN) {
  const r = rg.RUNDGANG_GLOBAL_START[an];
  ok(r.schritte.length >= 5 && /^[a-z0-9-]{1,40}$/.test(r.raum), `Rundgang „${an}“: ${r.schritte.length} Schritte, Merker „${r.raum}“ passt zum Muster des Servers`);
  // E-567: Ein Ziel darf eine Wähler-Liste sein („a, b“ — der Rundgang nimmt das erste SICHTBARE Element, am Handy z. B. den Menü-Knopf).
  const teile = (z?: string) => (z ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  ok(r.schritte.some((x) => teile(x.ziel).includes('[data-fiaon="gs-schalter"]')), `Rundgang „${an}“ erklärt den Schalter`);
  const ziele = r.schritte.map((x) => x.ziel).filter((z): z is string => !!z && z.startsWith("[data-block="));
  const schluessel = { ...S.VERTRIEB_BLOCK, ...S.GESPRAECHE_BLOCK, ...S.BACKOFFICE_BLOCK, aufgaben: S.AUFGABEN_BLOCK, anruf_rechnung: ANRUF_TEXT.rechnung, anruf_pruefung: ANRUF_TEXT.pruefung /* E-670 */, anruf_annahme: ANRUF_TEXT.annahme /* E-680 */ } as Record<string, unknown>;
  ok(ziele.every((z) => teile(z).every((t) => /^\[data-block="([a-z_]+)"\]$/.test(t) && !!schluessel[/"([a-z_]+)"/.exec(t)![1]])), `Rundgang „${an}“: jeder Block-Wähler gibt es wirklich`, ziele);
}
ok(/data-block=\{(k\.)?b\.key\}/.test(seite) && /data-fiaon="gs-rollen"/.test(seite) && /data-fiaon="gs-altbalken"/.test(seite), "die Seite trägt die Wähler, auf die die Rundgänge zeigen");
const neuigkeit = /id: "2026-12-09-e561-[\s\S]*?\n  \},/.exec(datei("client/src/pages/agent/updates-data.ts"))?.[0] ?? "";
ok(neuigkeit.length > 300 && /Alte Ansicht/.test(neuigkeit) && /important: true/.test(neuigkeit), "Neuigkeit für das Team: neue Startansicht, Schalter „Alte Ansicht“, einmaliger Hinweis");
const changelog = /## 09\.12\.2026 — E-561[\s\S]*?(?=\n## |$)/.exec(datei("CHANGELOG.md"))?.[0] ?? "";
ok(changelog.length > 300, "CHANGELOG.md trägt E-561");

// ── I ───────────────────────────────────────────────────────────────────────
console.log("\n── I  Wortregeln");
const neu = [
  "shared/fiaon-global-start.ts", "server/lib/fiaon-global-start.ts", "server/routes/fiaon-global-start.ts", "client/src/pages/agent/global-start.tsx",
  "client/src/pages/agent/global-start-merker.ts", "client/src/pages/agent/rundgang-global-start.ts", "client/src/styles/office-global-start.css",
  "client/src/styles/office-ansicht.css", "scripts/pruef-e561-startansicht.ts",
];
// Die Prüfmuster stehen zusammengesetzt, damit diese Datei sich selbst nicht trifft.
const partner = new RegExp(["north", "west"].join(""), "i");
// Echte Namen stehen nie in diesem öffentlichen Repo. Die Sperrwörter kommen aus einer lokalen, nicht eingecheckten Datei
// (ein Wort je Zeile, # = Kommentar): Pfad aus PRUEF_SPERRWOERTER, sonst ~/.fiaon-pruef-sperrwoerter. Fehlt sie, wird nur
// dieser eine Schritt übersprungen (und gesagt).
const sperrDatei = process.env.PRUEF_SPERRWOERTER || resolve(process.env.HOME || ".", ".fiaon-pruef-sperrwoerter");
const sperrWoerter = (() => { try { return readFileSync(sperrDatei, "utf8").split(/\r?\n/).map((z) => z.trim()).filter((z) => z && !z.startsWith("#")); } catch { return [] as string[]; } })();
const namen = sperrWoerter.length ? new RegExp(sperrWoerter.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")) : null;
if (!namen) console.log("  ÜBERSPRUNGEN  Namens-Prüfung: keine lokale Sperrwort-Datei gefunden.");
for (const p of neu) {
  const t = datei(p);
  ok(!partner.test(t), `${p}: kein Partnername`);
  if (namen) ok(!namen.test(t), `${p}: keine echten Namen`);
}
ok(!partner.test(neuigkeit + changelog) && !(namen && namen.test(neuigkeit + changelog)), `Neuigkeit und CHANGELOG (E-561) ohne Partnernamen${namen ? " und echte Namen" : ""}`);
// Alle Sätze, die ein Mensch liest: die Text-Tafeln der Regeln, die Rundgänge, die Neuigkeit.
const saetze: string[] = [
  ...Object.values(S.START_TEXT), ...Object.values(S.START_ANSICHT_NAME),
  ...[S.VERTRIEB_BLOCK, S.GESPRAECHE_BLOCK, S.BACKOFFICE_BLOCK].flatMap((t) => Object.values(t).flatMap((x) => [x.titel, x.hinweis, x.leer])),
  S.AUFGABEN_BLOCK.titel, S.AUFGABEN_BLOCK.hinweis, S.AUFGABEN_BLOCK.leer,
  ...Object.values(S.BACKOFFICE_SCHRITT).flatMap((x) => [x.tun, x.nachhalten ?? "", x.wartet]),
  ...S.START_ANSICHTEN.flatMap((an) => rg.RUNDGANG_GLOBAL_START[an].schritte.flatMap((x) => [x.titel, x.text, x.tipp ?? ""])),
  rg.RUNDGANG_ALT_SCHALTER.titel, rg.RUNDGANG_ALT_SCHALTER.text, neuigkeit,
].filter(Boolean);
// Aus den Hausregeln (Vertriebsplan 08.12., E-468, E-488): Diese Wörter sagt das Team nicht — sie stehen auch in keiner Zeile.
const VERBOTEN: [RegExp, string][] = [
  [/\bBeratung/i, "„Beratung“"], [/\bbis zu\b/i, "„bis zu“"], [/garantier/i, "„garantiert“"], [/Festpreis/i, "„Festpreis“"], [/unverbindlich/i, "„unverbindlich“"],
  [/Bank entscheidet|Institut entscheidet/i, "Bank-Satz"], [/keine Zusage/i, "„keine Zusage“"], [/Bonitätsmanager/i, "„Bonitätsmanager“ (Privatkunden-Wort)"],
];
for (const [re, wort] of VERBOTEN) { const fund = saetze.find((s) => re.test(s)); ok(!fund, `kein Satz mit ${wort}`, fund); }
ok(!saetze.some((s) => /\b(Sie|Ihnen|Ihre[rnms]?)\b/.test(s.replace(/„[^“]*“/g, ""))), "interne Sätze in der du-Form (Sie nur in zitierten Kundensätzen)", saetze.find((s) => /\b(Sie|Ihnen|Ihre[rnms]?)\b/.test(s.replace(/„[^“]*“/g, ""))));
// Fachwörter des Back Office stehen nie ohne Erklärung.
const boText = Object.values(S.BACKOFFICE_SCHRITT).map((x) => `${x.tun} ${x.nachhalten ?? ""} ${x.wartet}`).join(" ");
ok(/EIN nachtragen \(= US-Steuernummer der Firma\)/.test(boText), "„EIN“ ist erklärt (= US-Steuernummer der Firma)");
ok(/Registered Agent eintragen \(= die offizielle US-Zustelladresse der Firma\)/.test(boText), "„Registered Agent“ ist erklärt (= die offizielle US-Zustelladresse)");
ok(/\(= Dissolution\)/.test(boText) && !/\bLLC\b/.test(Object.values(S.BACKOFFICE_BLOCK).map((x) => x.titel + x.hinweis).join(" ")), "„Dissolution“ steht nur als Übersetzung dabei; die Block-Titel kommen ohne Fachwort aus");
const boRundgang = rg.RUNDGANG_GLOBAL_START.backoffice.schritte.map((x) => `${x.titel} ${x.text} ${x.tipp ?? ""}`).join(" ");
ok(/Die EIN ist die US-Steuernummer der Firma/.test(boRundgang) && !/Station|Fahrplan|Etappe/.test(boRundgang), "Rundgang Back Office: EIN erklärt, ohne interne Wörter (Station, Fahrplan, Etappe)");
// Kurz: Titel höchstens 50 Zeichen, der Satz darunter höchstens 110 (Justin 12.10.: „überall viel zu viel Text“).
const tafeln = [S.VERTRIEB_BLOCK, S.GESPRAECHE_BLOCK, S.BACKOFFICE_BLOCK, { aufgaben: S.AUFGABEN_BLOCK }].flatMap((t) => Object.values(t));
ok(tafeln.every((x) => x.titel.length <= 50), "Block-Titel ≤ 50 Zeichen", tafeln.filter((x) => x.titel.length > 50).map((x) => x.titel));
ok(tafeln.every((x) => x.hinweis.length <= 110 && x.leer.length <= 80), "Block-Sätze ≤ 110 Zeichen, Leer-Sätze ≤ 80", tafeln.filter((x) => x.hinweis.length > 110 || x.leer.length > 80).map((x) => x.hinweis));
ok(Object.values(S.BACKOFFICE_SCHRITT).every((x) => x.tun.length <= 120 && x.wartet.length <= 80), "Back-Office-Sätze ≤ 120 Zeichen");

console.log(`\n${rot.length ? "ROT" : "GRÜN"}: ${gut} ok, ${rot.length} rot`);
if (rot.length) { for (const r of rot) console.log(`  · ${r}`); process.exit(1); }
