// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND MARA AUF WHATSAPP — DIE ZEITWAHL FÜR DAS GESPRÄCH MIT JUSTIN (16.11.2026)
//
// Befund 10.11.2026 (Produktion nur gelesen): Ein Business-Lead aus WhatsApp bekam fünfmal hintereinander wörtlich
// „Diese Zeit ist leider gerade vergeben“ — auch für die Zeit, die Mara selbst angeboten hatte. Ursache: Die Anfrage aus
// WhatsApp trug keine E-Mail, `buchen` las den Kontakt mit E-Mail-Pflicht, und jedes Scheitern hieß „vergeben“. Danach schloss
// sich sein Anruf-Auftrag mit „bitte nicht anrufen“, obwohl kein Termin stand.
//
//   A1 EINE Regel: jede angebotene Zeit besteht die Buchungsprüfung (freieZeitFinden — dieselbe Funktion in der Annahme).
//   A2 Text → Berliner Zeit („Freitag 9 Uhr“, „9.30“, „Dann 9“, Sommer-/Winterzeit, Mitternacht in Berlin vs. UTC).
//   A3 Der Verlauf vom 10.11. nachgespielt (ohne Namen): jede Antwort des Kunden bucht oder fragt eindeutig nach.
//   A4 Belegte Zeit → zwei konkrete freie Zeiten in der Nähe; die Sätze bestehen Hauswand und Business-Wand.
//   A5 Nie zweimal hintereinander dieselbe Absage.
//   A6 Kontakt ohne E-Mail (Anfrage aus WhatsApp) bucht; ergänzt aus einer zweiten Anfrage desselben Anschlusses.
//   A7 Anruf-Auftrag: „spricht auf WhatsApp mit Mara“ schließt ihn nicht mehr (bleibt offen bis zum Termin).
//   A8 E-556 (08.12.2026, Runde 2 T1/K8): Die Absage nennt die Gesprächsperson (gp) statt „bei Herrn Schwarzott“; ohne gp
//      byte-gleich wie vorher; die Absage wird weiter erkannt (nie zweimal dieselbe); die Übergabe bleibt bei Justin.
//      Erfundene Gesprächsperson: „Erika Beispiel“.
//      E-556 Runde 3 (09.12.2026, K2-11/K2-12): mit gp nennt die Übergabe „Justin Schwarzott“ (voller Name), und die englische
//      Absage sagt „not available“ statt „not free“ — waAbsageForm erkennt beide Wortlaute; ohne gp weiter byte-gleich.
//
//   env -i PATH="$PATH" HOME="$HOME" node_modules/.bin/tsx scripts/pruef-mara-wa-termin.ts
//
// Reine Funktionen, keine Datenbank, kein Netz. Repo öffentlich: nur erfundene Menschen, Nummern aus dem Prüfbereich.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";

// Kein Schlüssel, keine echte Datenbank: Module, die den Pool nur importieren, bekommen eine Adresse, die nirgends hinführt.
for (const k of ["DATABASE_URL_EXTERN", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "WHATSAPP_TOKEN", "BREVO_API_KEY"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft nur ohne Schlüssel.`); process.exit(3); }
}
process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
process.env.CRONS = "aus";

let geprueft = 0, fehler = 0;
const ok = (b: unknown, t: string) => { geprueft++; if (!b) { fehler++; console.log(`  ✗ ${t}`); } };
const gleich = (ist: unknown, soll: unknown, t: string) => ok(JSON.stringify(ist) === JSON.stringify(soll), `${t} — ist: ${JSON.stringify(ist)}, soll: ${JSON.stringify(soll)}`);
const abschnitt = (t: string) => console.log(`\n── ${t}`);
const lies = (p: string) => readFileSync(p, "utf8");

const W = await import("../shared/fiaon-mara-wa-termin");
const MB = await import("../shared/fiaon-mara-business");
const TAKT = await import("../shared/fiaon-lead-takt");
const { globalZeitenRechnen, zweitenDeckelAnwenden } = await import("../server/lib/fiaon-global-zeiten");
const { globalKontaktLesen } = await import("../server/lib/fiaon-global-termin");
const { sendePruefung } = await import("../server/lib/fiaon-whatsapp");
const { plusWerktage } = await import("../shared/fiaon-wiedervorlage");

// Justins Gesprächszeiten im Prüfstand: Mo–Fr 09:00–12:00 (30-Minuten-Raster), höchstens 3 Lead-Gespräche je Tag.
const FENSTER = [1, 2, 3, 4, 5].map((wochentag) => ({ wochentag, von: "09:00", bis: "12:00", aktiv: true }));
const rechnen = (jetzt: Date, belegt: { beginn: string; dauerMin: number; zaehltAlsGlobal?: boolean }[] = []) =>
  globalZeitenRechnen({ jetzt, fenster: FENSTER, belegt, tage: 14, proTag: 3 });
// Der 10.11.2026, 08:42 Berlin (Dienstag) — wie im Befund.
const JETZT = new Date("2026-11-10T07:42:00.000Z");
const ERG = rechnen(JETZT);
const FREI = ERG.frei;

// ═══ A1 ════════════════════════════════════════════════════════════════════
abschnitt("A1 EINE Regel: was Mara anbietet, besteht die Buchungsprüfung");
ok(FREI.length > 20, `freie Zeiten gerechnet (${FREI.length})`);
const angebot = W.waZeitAngebot(FREI, 3);
gleich(angebot.length, 3, "Angebot: drei Zeiten an drei Tagen");
ok(new Set(angebot.map((x) => x.tag)).size === 3, "Angebot: drei verschiedene Tage");
for (const x of [...angebot, ...FREI.slice(0, 8)]) {
  ok(W.freieZeitFinden(FREI, x) === x, `angeboten ${x.tag} ${x.zeit} → die Buchungsprüfung sagt frei`);
  // So sieht Mara die Zeit im Auftrag: „Freitag, 13.11., 09:00 Uhr [2026-11-13 09:00]“ — und so schreibt sie sie zurück.
  const zeile = `${W.waZeitText(x.tag, x.zeit)} [${x.tag} ${x.zeit}]`;
  const m = zeile.match(/\[(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})\]/);
  ok(!!m && W.freieZeitFinden(FREI, { tag: m[1], zeit: m[2] }) === x, `Auftragszeile „${zeile}“ → zurückgelesen frei`);
}
// Mit dem zweiten Deckel (Gesamtdeckel) bleibt es dieselbe Liste, die die Annahme prüft.
const mitDeckel = zweitenDeckelAnwenden(ERG, { "2026-11-12": 0 });
ok(!mitDeckel.frei.some((f) => f.tag === "2026-11-12") && W.freieZeitFinden(mitDeckel.frei, { tag: "2026-11-12", zeit: "09:00" }) === null, "voller Tag (Gesamtdeckel) → weder angeboten noch buchbar");
ok(W.waZeitAngebot(mitDeckel.frei, 3).every((x) => W.freieZeitFinden(mitDeckel.frei, x) === x), "Angebot nach Deckel → alles buchbar");
gleich(W.waZeitNormal("9"), "09:00", "„9“ → 09:00");
gleich(W.waZeitNormal("9:00"), "09:00", "„9:00“ → 09:00");
gleich(W.waZeitNormal("9.30"), "09:30", "„9.30“ → 09:30");
gleich(W.waZeitNormal("09:30 Uhr"), "09:30", "„09:30 Uhr“ → 09:30");
gleich(W.waZeitNormal("25:00"), null, "25:00 → unlesbar");
gleich(W.waTagNormal("2026-11-31"), null, "31.11. gibt es nicht");
ok(W.freieZeitFinden(FREI, { tag: "2026-11-13", zeit: "9:00" })?.zeit === "09:00", "Modell schreibt „9:00“ → dieselbe freie Zeit wie „09:00“");
ok(W.freieZeitFinden(FREI, { tag: "2026-11-14", zeit: "09:00" }) === null, "Samstag → nicht frei (keine Arbeitszeit)");
ok(W.freieZeitFinden(FREI, { tag: "2026-11-10", zeit: "09:30" }) === null, "heute 09:30 bei 08:42 → nicht frei (zwei Stunden Vorlauf)");
const gt = lies("server/lib/fiaon-global-termin.ts");
ok(/const slot = freieZeitFinden\(angebot\.ergebnis\.frei, \{ tag: ein\.tag, zeit: ein\.zeit \}\);/.test(gt) && !/ergebnis\.frei\.find\(\(f\) => f\.tag === ein\.tag/.test(gt),
  "Quelltext: die Annahme (globalTerminBuchen) prüft mit DERSELBEN Funktion freieZeitFinden");
const mbs = lies("server/lib/fiaon-mara-business.ts");
ok(/const \{ globalAngebotLaden \} = await import\("\.\/fiaon-global-termin"\);\s*const st = await globalAngebotLaden\(\);/.test(mbs), "Quelltext: Maras freie Zeiten kommen aus globalAngebotLaden — derselben Quelle wie die Annahme");

// ═══ A2 ════════════════════════════════════════════════════════════════════
abschnitt("A2 Text → Berliner Zeit");
const w1 = W.waWunschAusText("Freitag 9 Uhr", JETZT);
gleich(w1, { tage: ["2026-11-13"], zeit: "09:00" }, "„Freitag 9 Uhr“ am Dienstag 10.11. → Freitag 13.11., 09:00");
gleich(W.freieZeitFinden(FREI, { tag: w1.tage[0], zeit: w1.zeit })?.beginn, "2026-11-13T08:00:00.000Z", "… = 08:00 UTC (Winterzeit, Berlin = UTC+1)");
const SOMMER = new Date("2026-07-07T06:00:00.000Z");
const wS = W.waWunschAusText("Freitag 9 Uhr", SOMMER);
gleich(wS.tage[0], "2026-07-10", "Sommer: „Freitag 9 Uhr“ am Dienstag 07.07. → Freitag 10.07.");
gleich(W.freieZeitFinden(rechnen(SOMMER).frei, { tag: wS.tage[0], zeit: wS.zeit })?.beginn, "2026-07-10T07:00:00.000Z", "… = 07:00 UTC (Sommerzeit, Berlin = UTC+2)");
gleich(W.waWunschAusText("Freitag um 9", JETZT), { tage: ["2026-11-13"], zeit: "09:00" }, "„Freitag um 9“");
gleich(W.waWunschAusText("9.30", JETZT), { tage: [], zeit: "09:30" }, "„9.30“ → 09:30, Tag aus dem Zusammenhang");
gleich(W.waWunschAusText("Dan 9", JETZT), { tage: [], zeit: "09:00" }, "„Dan 9“ (Tippfehler) → 09:00");
gleich(W.waUhrzeitAusText("Hier steht doch um 9.00?"), "09:00", "„Hier steht doch um 9.00?“ → 09:00");
gleich(W.waUhrzeitAusText("halb 10"), "09:30", "„halb 10“ → 09:30");
gleich(W.waWunschAusText("Am 13.11. um 9", JETZT), { tage: ["2026-11-13"], zeit: "09:00" }, "„Am 13.11. um 9“ — das Datum ist keine Uhrzeit");
gleich(W.waWunschAusText("Montag 16.11. 10:30 Uhr", JETZT), { tage: ["2026-11-16"], zeit: "10:30" }, "Wochentag + Datum desselben Tages → ein Tag");
gleich(W.waUhrzeitAusText("Wir haben 12 Mitarbeiter und wollen in den USA expandieren"), null, "langer Satz mit Zahl → keine Uhrzeit");
gleich(W.waUhrzeitAusText("Sie sind verwirrt"), null, "„Sie sind verwirrt“ → keine Uhrzeit");
gleich(W.waUhrzeitAusText("9 oder 10 Uhr"), null, "zwei Uhrzeiten → unklar (nicht raten)");
gleich(W.waTageAusText("übermorgen", JETZT), ["2026-11-12"], "„übermorgen“ → 12.11. (nicht „morgen“)");
const FR_MITTAG = new Date("2026-11-13T11:00:00.000Z"); // Freitag 12:00 Berlin
const naechsterFr = W.waTerminEntscheiden({ modell: null, kunde: "Freitag 9 Uhr", kontext: null, jetzt: FR_MITTAG, frei: rechnen(FR_MITTAG).frei });
ok(naechsterFr.art === "rueckfrage" && naechsterFr.kandidaten.length === 1 && naechsterFr.kandidaten[0].tag === "2026-11-20", "„Freitag 9 Uhr“ am Freitag um 12 → nachfragen „Meinen Sie Freitag, 20.11.?“ (nie still eine Woche später buchen)");
gleich(W.waTageAusText("Guten Morgen, morgen passt", JETZT), ["2026-11-11"], "„Guten Morgen“ ist kein Tag, „morgen“ schon");
// Mitternacht: 23:30 UTC am 12.11. ist in Berlin schon Freitag, der 13.11. — „heute“ muss der Berliner Tag sein.
gleich(W.waTageAusText("heute", new Date("2026-11-12T23:30:00.000Z")), ["2026-11-13"], "„heute“ um 00:30 Berlin = Berliner Tag (nicht der UTC-Tag)");
gleich(W.waTageAusText("Freitag, 13.11., 09:00 Uhr oder Montag, 16.11., 09:00 Uhr", JETZT), ["2026-11-13", "2026-11-16"], "Maras Satz mit zwei Zeiten → zwei Tage, in Textreihenfolge");

// ═══ A3 ════════════════════════════════════════════════════════════════════
abschnitt("A3 Der Verlauf vom 10.11. nachgespielt");
const MARA1 = "Sehr gern, Herr Schwarzott kann Sie per WhatsApp anrufen. Dafür bräuchte ich nur eine feste Zeit: Freitag wären noch 09:30 Uhr, 10:30 Uhr oder 11:30 Uhr deutscher Zeit frei.";
const MARA2 = "Herr Schwarzott hat zum Beispiel Freitag, 13.11., 09:00 Uhr oder Montag, 16.11., 09:00 Uhr frei. Was passt Ihnen am besten?";
const ent = (modell: any, kunde: string, kontext: string | null, frei = FREI) => W.waTerminEntscheiden({ modell, kunde, kontext, jetzt: JETZT, frei });
const b1 = ent({ tag: "2026-11-13", zeit: "09:30" }, "9.30", MARA1);
ok(b1.art === "buchen" && b1.slot.tag === "2026-11-13" && b1.slot.zeit === "09:30" && b1.quelle === "modell", "„9.30“ (Modell: Freitag 09:30) → buchen");
const b1b = ent({ tag: "2026-11-13", zeit: "9.30" }, "9.30", MARA1);
ok(b1b.art === "buchen" && b1b.slot.zeit === "09:30", "Modell schreibt „9.30“ → normalisiert, buchen");
const b1c = ent(null, "9.30", MARA1);
ok(b1c.art === "buchen" && b1c.slot.tag === "2026-11-13" && b1c.slot.zeit === "09:30" && b1c.quelle === "kunde", "ohne Modellzeit: „9.30“ + Maras „Freitag“ → Freitag 09:30 buchen");
const b2 = ent({ tag: "2026-11-13", zeit: "09:00" }, "Dan 9", MARA2);
ok(b2.art === "buchen" && b2.slot.zeit === "09:00", "„Dan 9“ (Modell: Freitag 09:00 — Maras eigenes Angebot) → buchen");
const b2b = ent(null, "Dan 9", MARA2);
ok(b2b.art === "rueckfrage" && b2b.kandidaten.length === 2 && b2b.kandidaten[0].tag === "2026-11-13" && b2b.kandidaten[1].tag === "2026-11-16",
  "„Dan 9“ ohne Modellzeit, zwei Tage im Angebot → nachfragen (Freitag oder Montag), nicht raten");
const b3 = ent(null, "Freitag um 9", MARA2);
ok(b3.art === "buchen" && b3.slot.tag === "2026-11-13" && b3.slot.zeit === "09:00", "„Freitag um 9“ → Freitag 09:00 buchen");
ok(b3.art === "buchen" && b3.slot.beginn === "2026-11-13T08:00:00.000Z", "… Beginn 08:00 UTC = 09:00 Berlin");
const b4 = ent({ tag: "2026-11-14", zeit: "09:00" }, "Freitag um 9", MARA2);
ok(b4.art === "buchen" && b4.slot.tag === "2026-11-13", "Modell greift daneben (Samstag), seine Worte sagen Freitag 9 → Freitag 09:00 buchen");
const b5 = ent({ tag: "2026-11-13", zeit: "09:00" }, "Freitag kann ich doch nicht, lieber Montag", MARA2);
ok(b5.art === "buchen" && b5.slot.tag === "2026-11-13", "freie Modellzeit gilt (das Modell liest den ganzen Verlauf) — der Leser greift nur ein, wenn sie nicht frei ist");
const b6 = ent({ tag: "2026-11-14", zeit: "09:00" }, "Freitag passt nicht, lieber Samstag 9", MARA2);
ok(b6.art === "nicht_frei" && b6.wunsch.tag === "2026-11-14", "verschiebt/sagt ab („passt nicht“) → der Leser rät nie, Samstag ist nicht frei");
const b7 = ent({ tag: "2026-11-13", zeit: "09:00" }, "Sie sind verwirrt", MARA2);
ok(b7.art === "buchen", "„Sie sind verwirrt“ mit Freitag 09:00 vom Modell → buchen (vorher: zum fünften Mal „vergeben“)");
const b8 = ent({ tag: "", zeit: "" }, "ok", null);
ok(b8.art === "rueckfrage" && b8.kandidaten.length === 2, "gar nichts Lesbares → nachfragen mit zwei Zeiten (nie „vergeben“)");

// ═══ A4 ════════════════════════════════════════════════════════════════════
abschnitt("A4 Belegte Zeit → zwei konkrete freie Zeiten");
const BELEGT = rechnen(JETZT, [{ beginn: "2026-11-13T08:00:00.000Z", dauerMin: 30, zaehltAlsGlobal: true }]).frei;
ok(W.freieZeitFinden(BELEGT, { tag: "2026-11-13", zeit: "09:00" }) === null, "Freitag 09:00 belegt → nicht frei");
const n1 = ent({ tag: "2026-11-13", zeit: "09:00" }, "Freitag um 9", MARA2, BELEGT);
ok(n1.art === "nicht_frei", "belegte Wunschzeit → „nicht frei“");
if (n1.art === "nicht_frei") {
  gleich(n1.alternativen.length, 2, "genau zwei Alternativen");
  ok(n1.alternativen.every((a) => W.freieZeitFinden(BELEGT, a) === a), "beide Alternativen bestehen die Buchungsprüfung");
  ok(n1.alternativen.every((a) => !(a.tag === "2026-11-13" && a.zeit === "09:00")), "die belegte Zeit ist nie eine Alternative");
  gleich(n1.alternativen.map((a) => `${a.tag} ${a.zeit}`), ["2026-11-13 09:30", "2026-11-13 10:00"], "Alternativen: derselbe Freitag, die nächsten Uhrzeiten");
}
gleich(W.zweiAlternativen(BELEGT, { tag: "2026-11-14", zeit: "09:00" }).map((a) => `${a.tag} ${a.zeit}`), ["2026-11-13 09:30", "2026-11-13 10:00"], "Samstag 9 → nächster Arbeitstag, nächste Uhrzeiten");
gleich(W.zweiAlternativen(BELEGT, { tag: null, zeit: null }).length, 2, "ohne Wunsch → die zwei frühesten");
gleich(W.zweiAlternativen([], { tag: "2026-11-13", zeit: "09:00" }), [], "keine freie Zeit → keine Alternative (dann Übergabe)");
const satzA = W.satzNichtFrei({ wunsch: W.waZeitText("2026-11-13", "09:00"), alternativen: ["Freitag, 13.11., 09:30 Uhr", "Freitag, 13.11., 10:00 Uhr"], link: "https://fiaon.com/g/Ab3dEf7hJk", art: "alternativen" });
ok(/Freitag, 13\.11\., 09:00 Uhr ist bei Herrn Schwarzott leider nicht frei\./.test(satzA) && /09:30 Uhr oder Freitag, 13\.11\., 10:00 Uhr/.test(satzA), `Absage nennt den Wunsch und zwei Zeiten: „${satzA}“`);
ok(!/vergeben\.\s*Sehr gern/.test(satzA) && !/gerade vergeben/.test(satzA), "kein „vergeben. Sehr gern.“ mehr");
const saetze = [
  satzA,
  W.satzNichtFrei({ wunsch: null, alternativen: ["Freitag, 13.11., 09:30 Uhr"], link: null, art: "alternativen" }),
  W.satzNichtFrei({ wunsch: W.waZeitText("2026-11-13", "09:00"), alternativen: [], link: "https://fiaon.com/g/Ab3dEf7hJk", art: "uebergabe" }),
  W.satzNichtFrei({ wunsch: "Friday, 13.11., 09:00", alternativen: ["Friday, 13.11., 09:30", "Monday, 16.11., 09:00"], link: null, art: "alternativen", englisch: true }),
  W.satzNichtFrei({ wunsch: null, alternativen: [], link: null, art: "uebergabe", englisch: true }),
  W.satzRueckfrage(["Freitag, 13.11., 09:00 Uhr", "Montag, 16.11., 09:00 Uhr"], null),
  W.satzRueckfrage(["Freitag, 13.11., 09:00 Uhr"], null), W.satzRueckfrage([], null), W.satzRueckfrage(["Friday, 13.11., 09:00"], "https://fiaon.com/g/Ab3dEf7hJk", true),
  W.satzWunschWeitergegeben("Freitag, 13.11., 09:30 Uhr"), W.satzWunschWeitergegeben(null, true),
];
for (const s of saetze) {
  const f = [...sendePruefung(s, { namen: [] }), ...MB.businessWand(s, { ersteAntwort: false })];
  ok(f.length === 0, `Satz „${s.slice(0, 60)}…“ besteht Hauswand und Business-Wand (${f.join(" · ")})`);
  ok(!/vergeben/i.test(s), `Satz ohne „vergeben“: „${s.slice(0, 40)}…“`);
}
ok(/Meinen Sie Freitag, 13\.11\., 09:00 Uhr oder Montag, 16\.11\., 09:00 Uhr\?/.test(saetze[5]), "Rückfrage nennt beide Zeiten");

// ═══ A5 ════════════════════════════════════════════════════════════════════
abschnitt("A5 Nie zweimal hintereinander dieselbe Absage");
const ALT_SATZ = "Diese Zeit ist leider gerade vergeben. Sehr gern. Herr Schwarzott hat zum Beispiel Freitag, 13.11., 09:00 Uhr oder Montag, 16.11., 09:00 Uhr frei. Was passt Ihnen am besten?";
gleich(W.waAbsageArt(null, 2), "alternativen", "erste Absage → mit zwei Zeiten");
gleich(W.waAbsageArt(MARA2, 2), "alternativen", "davor ein Angebot (keine Absage) → mit zwei Zeiten");
gleich(W.waAbsageArt(satzA, 2), "uebergabe", "davor schon eine Absage mit Zeiten → Übergabe an Herrn Schwarzott");
gleich(W.waAbsageArt(ALT_SATZ, 2), "uebergabe", "davor der alte Satz („gerade vergeben“) → Übergabe (gilt auch für Gespräche von vor dem Fix)");
gleich(W.waAbsageArt(saetze[2], 2), "alternativen", "davor die Übergabe → wieder mit Zeiten (nicht dieselbe Übergabe)");
gleich(W.waAbsageArt(null, 0), "uebergabe", "keine freie Zeit mehr → Übergabe");
// Fünf Fehlgriffe in Folge wie am 10.11. — nie zweimal derselbe Satz, jede zweite Absage geht an Herrn Schwarzott.
let letzte: string | null = MARA1;
const folge: string[] = [];
for (const wunsch of [["2026-11-13", "09:00"], ["2026-11-13", "09:00"], ["2026-11-13", "09:00"], ["2026-11-13", "09:00"], ["2026-11-13", "09:00"]]) {
  const alt = W.zweiAlternativen(BELEGT, { tag: wunsch[0], zeit: wunsch[1] });
  const art = W.waAbsageArt(letzte, alt.length);
  const s = W.satzNichtFrei({ wunsch: W.waZeitText(wunsch[0], wunsch[1]), alternativen: alt.map((a) => W.waZeitText(a.tag, a.zeit)), link: null, art });
  folge.push(art);
  ok(s.trim() !== String(letzte ?? "").trim(), `Absage ${folge.length} ist nicht wörtlich die vorige`);
  letzte = s;
}
gleich(folge, ["alternativen", "uebergabe", "alternativen", "uebergabe", "alternativen"], "fünf Fehlgriffe: Zeiten und Übergabe wechseln sich ab");
ok(!/"Diese Zeit ist leider gerade vergeben\./.test(mbs) && !/"That time has just been taken/.test(mbs), "Quelltext: der alte Satz „Diese Zeit ist leider gerade vergeben“ ist aus Maras Server-Antwort raus");
ok(/waAbsageArt\(letzteMara, alternativen\.length\)/.test(mbs) && /text\.trim\(\) === letzteMara\.trim\(\)\) text = satzUebergabe/.test(mbs), "Quelltext: Absage-Art aus Maras letzter Nachricht + Wache gegen wörtliche Wiederholung");
ok(/if \(b\.grund === "nicht_frei"\)/.test(mbs) && /satzWunschWeitergegeben\(zeitText\(e\.slot\.tag, e\.slot\.zeit\), k\.englisch, gp\);\s*await ein\.anJustinUebergeben/.test(mbs), "Quelltext: nur „nicht_frei“ wird als nicht frei gesagt; technischer Fehler → Wunsch an Justin, nie „vergeben“");

// ═══ A6 ════════════════════════════════════════════════════════════════════
abschnitt("A6 Kontakt ohne E-Mail (Anfrage aus WhatsApp)");
const roh = { name: "Business-Lead", firma: "", email: "", telefon: "+4915500000001", sprache: "de" };
const kOhne = globalKontaktLesen(roh, { ohneMail: true });
ok(!("error" in kOhne) && (kOhne as any).email === "" && (kOhne as any).telefon === "+4915500000001", "Maras Buchung: leere E-Mail erlaubt → Kontakt gültig (vorher: Fehler → „vergeben“)");
const kForm = globalKontaktLesen(roh);
ok("error" in kForm && (kForm as any).feld === "email", "öffentliches Formular (ohne opt): E-Mail bleibt Pflicht");
const kKaputt = globalKontaktLesen({ ...roh, email: "kaputt@" }, { ohneMail: true });
ok("error" in kKaputt && (kKaputt as any).feld === "email", "auch für Mara: eine FALSCHE E-Mail fliegt (nur eine leere ist erlaubt)");
gleich(W.kontaktErgaenzen({ name: "", firma: "", email: "" }, [{ name: "Max Muster", firma: "Muster GmbH", email: "max@muster.example" }]),
  { name: "Max Muster", firma: "Muster GmbH", email: "max@muster.example" }, "leere Felder aus der zweiten Anfrage desselben Anschlusses");
gleich(W.kontaktErgaenzen({ name: "Erika Beispiel", firma: "", email: "erika@beispiel.example" }, [{ name: "Max Muster", firma: "Muster GmbH", email: "max@muster.example" }]),
  { name: "Erika Beispiel", firma: "Muster GmbH", email: "erika@beispiel.example" }, "was da ist, bleibt — nur Leeres wird gefüllt");
gleich(W.kontaktErgaenzen(null, [{ email: "kaputt" }, { email: "ok@muster.example" }]).email, "", "eine unlesbare Adresse wird nie übernommen (die erste nicht-leere zählt)");
ok(/const kontakt = globalKontaktLesen\([\s\S]{0,300}?\{ ohneMail: true \}/.test(mbs), "Quelltext: Maras buchen liest den Kontakt mit { ohneMail: true }");
ok(/kontaktErgaenzen\(a, weitere\)/.test(mbs) && /RIGHT\(REGEXP_REPLACE\(COALESCE\(telefon, ''\), '\\\\D', '', 'g'\), 9\) = \$\{k9\}/.test(mbs), "Quelltext: businessKontakt ergänzt aus Anfragen desselben Anschlusses");
ok(/if \(!k\.email\) console\.log\([^)]*ohne E-Mail/.test(gt) && /else await versendenUndProtokollieren\(\s*"global_termin"/.test(gt), "Quelltext: ohne E-Mail keine Bestätigungs-Mail (Mara bestätigt auf WhatsApp)");

// ═══ A7 ════════════════════════════════════════════════════════════════════
abschnitt("A7 Anruf-Auftrag: ohne Termin nie „bitte nicht anrufen“ durch Mara");
gleich(TAKT.auftragNachEreignis("weg_whatsapp"), "offen_lassen", "„spricht auf WhatsApp mit Mara“ → Anruf-Auftrag bleibt offen");
gleich(TAKT.auftragNachEreignis("termin_gebucht"), "schliessen", "Termin gebucht → Auftrag schließt sich (unverändert)");
gleich(TAKT.auftragNachEreignis("weg_mail"), "schliessen", "Wahl E-Mail → Justin schreibt, Auftrag zu (unverändert)");
const lt = lies("server/lib/fiaon-lead-takt.ts");
const satzWa = lt.match(/weg_whatsapp: "([^"]+)"/)?.[1] ?? "";
ok(!!satzWa && !/bitte nicht anrufen/.test(satzWa), `Vermerk für WhatsApp ohne „bitte nicht anrufen“: „${satzWa}“`);
ok(/weg === "whatsapp" \? \{ wiedervorlage: plusWerktage\(berlinHeuteIso\(\), 1\) \}/.test(mbs), "Quelltext: wegSetzen gibt für WhatsApp die Wiedervorlage am nächsten Werktag mit");
gleich(plusWerktage("2026-11-13", 1), "2026-11-16", "Wiedervorlage: Freitag → Montag");
gleich(plusWerktage("2026-11-10", 1), "2026-11-11", "Wiedervorlage: Dienstag → Mittwoch");

// ═══ A8 E-556 ══════════════════════════════════════════════════════════════
abschnitt("A8 E-556 (08.12.2026): die Absage nennt die Gesprächsperson — ohne gp byte-gleich, die Übergabe bleibt bei Justin");
{
  // Erfundene Gesprächsperson (Repo öffentlich). Im Betrieb kommt gp aus „Gespräche führt“ (mbGp, shared/fiaon-mara-business.ts).
  const GP = { name: "Erika Beispiel" }, OHNE = { name: null };
  const L = "https://fiaon.com/g/Ab3dEf7hJk";
  const WU = "Freitag, 13.11., 09:00 Uhr", Z1 = "Freitag, 13.11., 09:30 Uhr", Z2 = "Freitag, 13.11., 10:00 Uhr";
  const nf = (o: any): string => W.satzNichtFrei({ wunsch: null, alternativen: [Z1, Z2], link: null, art: "alternativen", ...o });

  // 1. Ohne gp (Justin führt) BYTE-GLEICH wie vor E-556 — die Zeichenketten sind die Ausgaben vom 08.12.2026 vor dem Umbau
  //    (Stand cafa551a), einmal gelesen und fest eingetragen.
  const ALT: [string, string][] = [
    [nf({}), `Diese Zeit ist bei Herrn Schwarzott leider nicht frei. Frei sind zum Beispiel ${Z1} oder ${Z2}. Welche Zeit passt Ihnen?`],
    [nf({ link: L }), `Diese Zeit ist bei Herrn Schwarzott leider nicht frei. Frei sind zum Beispiel ${Z1} oder ${Z2}. Welche Zeit passt Ihnen? Oder wählen Sie selbst: ${L}`],
    [nf({ alternativen: [Z1] }), `Diese Zeit ist bei Herrn Schwarzott leider nicht frei. Frei ist zum Beispiel ${Z1}. Passt Ihnen das?`],
    [nf({ wunsch: WU, link: L }), `${WU} ist bei Herrn Schwarzott leider nicht frei. Frei sind zum Beispiel ${Z1} oder ${Z2}. Welche Zeit passt Ihnen? Oder wählen Sie selbst: ${L}`],
    [nf({ wunsch: WU, alternativen: [Z1] }), `${WU} ist bei Herrn Schwarzott leider nicht frei. Frei ist zum Beispiel ${Z1}. Passt Ihnen das?`],
    [nf({ englisch: true }), `That time is unfortunately not free. Mr Schwarzott is free on ${Z1} or ${Z2} (German time). Which suits you?`],
    [nf({ englisch: true, wunsch: WU, link: L }), `${WU} is unfortunately not free. Mr Schwarzott is free on ${Z1} or ${Z2} (German time). Which suits you? You can also choose yourself: ${L}`],
    [nf({ englisch: true, alternativen: [Z1] }), `That time is unfortunately not free. Mr Schwarzott is free on ${Z1} (German time). Which suits you?`],
    [nf({ art: "uebergabe" }), "Das tut mir leid, diese Zeit ist ebenfalls nicht frei. Ich gebe Ihren Wunsch direkt an Herrn Schwarzott weiter, er meldet sich persönlich und stimmt die Zeit mit Ihnen ab."],
    [nf({ art: "uebergabe", wunsch: WU, link: L }), `Das tut mir leid, ${WU} ist ebenfalls nicht frei. Ich gebe Ihren Wunsch direkt an Herrn Schwarzott weiter, er meldet sich persönlich und stimmt die Zeit mit Ihnen ab. Alle freien Zeiten sehen Sie auch hier: ${L}`],
    [nf({ art: "uebergabe", englisch: true }), "I am sorry, that time is not free either. I am passing your request straight to Mr Schwarzott; he will get in touch personally to agree a time with you."],
    [nf({ art: "uebergabe", englisch: true, wunsch: WU, link: L }), `I am sorry, ${WU} is not free either. I am passing your request straight to Mr Schwarzott; he will get in touch personally to agree a time with you. You can also see all free times here: ${L}`],
  ];
  for (const [ist, soll] of ALT) gleich(ist, soll, "ohne Gesprächsperson byte-gleich wie vor E-556");
  ok(nf({ gp: null }) === nf({}) && nf({ gp: null, englisch: true, wunsch: WU }) === nf({ englisch: true, wunsch: WU }) && nf({ gp: undefined, alternativen: [Z1] }) === nf({ alternativen: [Z1] }), "gp null/fehlt = Justin führt (derselbe Satz)");

  // 2. Mit gp: die Gesprächsperson (ohne brauchbaren Namen neutral), nie Justin; „ist … leider nicht frei“ bleibt drin.
  //    E-556 Runde 3 (K2-12): englisch „is unfortunately not available“ (vorher „not free“ — „free“ ist auf den englischen Seiten ein
  //    gesperrtes Preiswort, Global-Wortwand 14-37); waAbsageForm erkennt den neuen Wortlaut.
  for (const en of [false, true]) for (const gp of [GP, OHNE]) for (const wunsch of [null, WU]) for (const zeiten of [[Z1, Z2], [Z1]]) for (const link of [null, L]) {
    const s = nf({ gp, englisch: en, wunsch, alternativen: zeiten, link });
    const fall = `${en ? "en" : "de"}, ${gp.name ?? "ohne Namen"}, ${wunsch ? "mit Wunsch" : "ohne Wunsch"}, ${zeiten.length} Zeit(en)${link ? ", mit Link" : ""}`;
    ok(!/Schwarzott/.test(s) && (gp.name ? s.includes("Erika Beispiel") : !/Erika/.test(s)), `mit gp (${fall}): ${gp.name ? "nennt die Gesprächsperson" : "neutral"}, nie Justin: „${s.slice(0, 80)}…“`);
    ok(W.waAbsageForm(s) === "alternativen" && (en ? /is unfortunately not available/.test(s) && !/\bfree\b/i.test(s) : /ist leider nicht frei/.test(s)), `mit gp (${fall}): als Absage erkannt (waAbsageForm)${en ? ", englisch ohne „free“" : ""}`);
    ok(zeiten.every((z) => s.includes(z)) && (!wunsch || s.startsWith(`${wunsch} `)) && (!link || s.endsWith(link)), `mit gp (${fall}): Wunsch, Zeiten und Link stehen drin`);
    ok(!/\b(?:Herrn?|Frau|Mr|Mrs|Ms)\.?\s+(?:Erika|Beispiel)\b/.test(s) && !/\b(?:er|sie|he|she)\s+(?:ruft|hat|has|calls)\b/.test(s), `mit gp (${fall}): kein „Herr/Frau“, kein Pronomen geraten`);
    const f = [...sendePruefung(s, { namen: [] }), ...MB.businessWand(s, { ersteAntwort: false, gp, land: "DE" })];
    ok(f.length === 0 && !/vergeben/i.test(s), `mit gp (${fall}): Hauswand und Business-Wand (mit Gesprächsperson) grün, kein „vergeben“ (${f.join(" · ")})`);
  }
  gleich(nf({ gp: GP, wunsch: WU }), `${WU} ist leider nicht frei. Für Ihr Erstgespräch hat Erika Beispiel zum Beispiel ${Z1} oder ${Z2} frei. Welche Zeit passt Ihnen?`, "mit gp: Wortlaut wie satzTelefon mit Gesprächsperson");
  gleich(nf({ gp: OHNE, alternativen: [Z1], link: L }), `Diese Zeit ist leider nicht frei. Für Ihr Erstgespräch ist zum Beispiel ${Z1} frei. Passt Ihnen das? Oder wählen Sie selbst: ${L}`, "ohne brauchbaren Namen: „ist … frei“");
  gleich(nf({ gp: OHNE }), `Diese Zeit ist leider nicht frei. Für Ihr Erstgespräch sind zum Beispiel ${Z1} oder ${Z2} frei. Welche Zeit passt Ihnen?`, "ohne brauchbaren Namen: „sind … frei“");
  gleich(nf({ gp: GP, englisch: true }), `That time is unfortunately not available. For your initial call, Erika Beispiel has time on ${Z1} or ${Z2} (German time). Which suits you?`, "englisch mit gp (K2-12: „not available“)");
  gleich(nf({ gp: OHNE, englisch: true, alternativen: [Z1] }), `That time is unfortunately not available. For your initial call, we have time on ${Z1} (German time). Which suits you?`, "englisch ohne Namen: „we have“");
  gleich(nf({ gp: GP, englisch: true, wunsch: WU, link: L }), `${WU} is unfortunately not available. For your initial call, Erika Beispiel has time on ${Z1} or ${Z2} (German time). Which suits you? You can also choose yourself: ${L}`, "englisch mit gp, Wunsch und Link");

  // 3. Die Übergabe bleibt bei Justin (er bekommt die Aufgabe und stimmt die Zeit ab). E-556 Runde 3 (K2-11): Führt jemand aus dem
  //    Team, nennt sie ihn beim vollen Namen — vorher derselbe Satz wie ohne gp („an Herrn Schwarzott“ / „to Mr Schwarzott“).
  //    K2-12: englisch dazu „not available either“ und „all available times“ statt „free“. Ohne gp byte-gleich (Liste ALT oben).
  gleich(nf({ art: "uebergabe", gp: GP }), "Das tut mir leid, diese Zeit ist ebenfalls nicht frei. Ich gebe Ihren Wunsch direkt an Justin Schwarzott weiter, er meldet sich persönlich und stimmt die Zeit mit Ihnen ab.", "Übergabe mit gp: „an Justin Schwarzott“ (K2-11)");
  gleich(nf({ art: "uebergabe", gp: GP, englisch: true, wunsch: WU, link: L }), `I am sorry, ${WU} is not available either. I am passing your request straight to Justin Schwarzott; he will get in touch personally to agree a time with you. You can also see all available times here: ${L}`, "Übergabe mit gp, englisch: „to Justin Schwarzott“, „not available either“, „all available times“ (K2-11/K2-12)");
  for (const en of [false, true]) for (const wunsch of [null, WU]) for (const link of [null, L]) {
    const fall = `${en ? "en" : "de"}${wunsch ? ", mit Wunsch" : ""}${link ? ", mit Link" : ""}`;
    const ohneGp = nf({ art: "uebergabe", englisch: en, wunsch, link });
    const mitGp = nf({ art: "uebergabe", gp: GP, englisch: en, wunsch, link });
    gleich(nf({ art: "uebergabe", gp: OHNE, englisch: en, wunsch, link }), mitGp, `Übergabe (${fall}): ohne brauchbaren Namen derselbe Satz (die Gesprächsperson kommt in der Übergabe nicht vor)`);
    gleich(mitGp, en
      ? ohneGp.replace("Mr Schwarzott", "Justin Schwarzott").replace("is not free either", "is not available either").replace("all free times", "all available times")
      : ohneGp.replace("Herrn Schwarzott", "Justin Schwarzott"), `Übergabe (${fall}) mit gp: nur der Name wird voll${en ? " (und „available“ statt „free“)" : ""} — sonst derselbe Satz`);
    ok(/Justin Schwarzott/.test(mitGp) && !/Herrn? Schwarzott|Mr\.? Schwarzott|Erika/.test(mitGp) && (!en || !/\bfree\b/i.test(mitGp)), `Übergabe (${fall}) mit gp: voller Name, nie „Herr/Mr Schwarzott“, nie die Gesprächsperson${en ? ", ohne „free“" : ""}`);
    gleich(W.waAbsageForm(mitGp), "uebergabe", `Übergabe (${fall}) mit gp: als Übergabe erkannt (waAbsageForm)`);
    gleich(W.waAbsageArt(mitGp, 2), "alternativen", `Übergabe (${fall}) mit gp: danach wieder Zeiten (nicht dieselbe Übergabe)`);
    for (const s of [ohneGp, mitGp]) {
      const f = [...sendePruefung(s, { namen: [] }), ...MB.businessWand(s, { ersteAntwort: false, gp: GP, land: "DE" })];
      ok(f.length === 0, `Übergabe (${fall}): Hauswand und die Wand mit Gesprächsperson lassen sie durch — die Übergabe an Justin bleibt frei (${f.join(" · ")})`);
    }
  }
  // 4. Ohne freie Zeit (kommt vom Server nicht vor — dort wählt waAbsageArt die Übergabe): fragt nach einer anderen Zeit, verspricht nichts.
  ok(nf({ gp: GP, alternativen: [] }) === "Diese Zeit ist leider nicht frei. Welche andere Zeit passt Ihnen?" && nf({ gp: OHNE, alternativen: [], englisch: true }) === "That time is unfortunately not available. Which other time would suit you?"
    && nf({ gp: GP, alternativen: [], englisch: true, link: L }) === `That time is unfortunately not available. Which other time would suit you? You can see all available times here: ${L}`
    && W.waAbsageForm(nf({ gp: GP, alternativen: [] })) === "alternativen" && W.waAbsageForm(nf({ gp: GP, alternativen: [], englisch: true })) === "alternativen", "mit gp ohne freie Zeit: fragt nach einer anderen Zeit (als Absage erkannt)");
  // E-556 Runde 3 (K2-12): waAbsageForm kennt alte und neue englische Wortlaute — und hält ein Angebot nicht für eine Absage.
  gleich(W.waAbsageForm(`That time is unfortunately not free. Mr Schwarzott is free on ${Z1} (German time). Which suits you?`), "alternativen", "waAbsageForm: der alte englische Wortlaut (Justin führt) bleibt erkannt");
  gleich(W.waAbsageForm("I am sorry, that time is not free either. I am passing your request straight to Mr Schwarzott; he will get in touch personally to agree a time with you."), "uebergabe", "waAbsageForm: die alte englische Übergabe bleibt erkannt");
  gleich(W.waAbsageForm(MB.satzTelefon([Z1, Z2], L, true, GP)), null, "waAbsageForm: ein Angebot mit Zeiten ist keine Absage (englisch, mit gp)");
  gleich(W.waAbsageForm(`You can see all available times here: ${L}`), null, "waAbsageForm: „available times“ allein ist keine Absage");
  // E-556 Runde 3 (K2-11): auch der Übergabe-Satz nach einem technischen Fehler (satzWunschWeitergegeben) nennt mit gp den vollen
  // Namen. Ohne gp BYTE-GLEICH — die Zeichenketten sind die Ausgaben vom Stand 00a24730 (vor Runde 3), einmal gelesen.
  for (const [ist, soll] of [
    [W.satzWunschWeitergegeben(Z1), `Danke. Ihre Wunschzeit ${Z1} gebe ich direkt an Herrn Schwarzott weiter, er bestätigt sie Ihnen persönlich.`],
    [W.satzWunschWeitergegeben(null), "Danke. Ihre Wunschzeit gebe ich direkt an Herrn Schwarzott weiter, er bestätigt sie Ihnen persönlich."],
    [W.satzWunschWeitergegeben(Z1, true), `Thank you. I am passing your preferred time, ${Z1}, straight to Mr Schwarzott; he will confirm it to you personally.`],
    [W.satzWunschWeitergegeben(null, true), "Thank you. I am passing your preferred time straight to Mr Schwarzott; he will confirm it to you personally."],
    [W.satzWunschWeitergegeben(Z1, false, null), W.satzWunschWeitergegeben(Z1)], [W.satzWunschWeitergegeben(null, true, null), W.satzWunschWeitergegeben(null, true)],
  ] as const) gleich(ist, soll, "Wunsch weitergegeben ohne Gesprächsperson byte-gleich wie vor Runde 3");
  gleich(W.satzWunschWeitergegeben(Z1, false, GP), `Danke. Ihre Wunschzeit ${Z1} gebe ich direkt an Justin Schwarzott weiter, er bestätigt sie Ihnen persönlich.`, "Wunsch weitergegeben mit gp: „an Justin Schwarzott“ (K2-11)");
  gleich(W.satzWunschWeitergegeben(null, true, GP), "Thank you. I am passing your preferred time straight to Justin Schwarzott; he will confirm it to you personally.", "Wunsch weitergegeben mit gp, englisch: „to Justin Schwarzott“");
  for (const en of [false, true]) for (const gp of [GP, OHNE]) for (const wunsch of [null, Z1]) {
    const s = W.satzWunschWeitergegeben(wunsch, en, gp);
    const f = [...sendePruefung(s, { namen: [] }), ...MB.businessWand(s, { ersteAntwort: false, gp, land: "DE" })];
    ok(/Justin Schwarzott/.test(s) && !/Herrn? Schwarzott|Mr\.? Schwarzott|Erika/.test(s) && f.length === 0 && W.waAbsageForm(s) === null,
      `Wunsch weitergegeben mit gp ${JSON.stringify(gp)} (${en ? "en" : "de"}${wunsch ? ", mit Wunsch" : ""}): voller Name, Wände grün, keine Absage (${f.join(" · ")})`);
  }

  // 5. Nie zweimal hintereinander dieselbe Absage — auch mit gp (fünf Fehlgriffe wie am 10.11.).
  let letzteGp: string | null = MARA1;
  const folgeGp: string[] = [];
  for (let i = 0; i < 5; i++) {
    const alt = W.zweiAlternativen(BELEGT, { tag: "2026-11-13", zeit: "09:00" });
    const art = W.waAbsageArt(letzteGp, alt.length);
    const s = W.satzNichtFrei({ wunsch: W.waZeitText("2026-11-13", "09:00"), alternativen: alt.map((a) => W.waZeitText(a.tag, a.zeit)), link: null, art, gp: GP });
    folgeGp.push(art);
    ok(s.trim() !== String(letzteGp ?? "").trim(), `mit gp: Absage ${i + 1} ist nicht wörtlich die vorige`);
    letzteGp = s;
  }
  gleich(folgeGp, ["alternativen", "uebergabe", "alternativen", "uebergabe", "alternativen"], "mit gp: Zeiten und Übergabe wechseln sich ab (die Absage mit Gesprächsperson wird erkannt)");
  // E-556 Runde 3 (K2-12): dasselbe englisch — mit den neuen Wortlauten („not available“, „not available either“).
  let letzteEn: string | null = null;
  const folgeEn: string[] = [];
  for (let i = 0; i < 5; i++) {
    const alt = W.zweiAlternativen(BELEGT, { tag: "2026-11-13", zeit: "09:00" });
    const art = W.waAbsageArt(letzteEn, alt.length);
    const s = W.satzNichtFrei({ wunsch: "Friday, 13.11., 09:00", alternativen: alt.map((a) => `${a.tag} ${a.zeit}`), link: null, englisch: true, art, gp: GP });
    folgeEn.push(art);
    ok(s.trim() !== String(letzteEn ?? "").trim() && !!W.waAbsageForm(s), `mit gp, englisch: Absage ${i + 1} ist nicht wörtlich die vorige und wird als Absage erkannt`);
    letzteEn = s;
  }
  gleich(folgeEn, ["alternativen", "uebergabe", "alternativen", "uebergabe", "alternativen"], "mit gp, englisch: Zeiten und Übergabe wechseln sich ab (auch mit „not available“)");

  // 6. Quelltext: der Typ kommt aus shared/fiaon-mara-business.ts — nur als Typ (kein Kreis zur Laufzeit).
  const q = lies("shared/fiaon-mara-wa-termin.ts");
  ok(/import type \{ MbGp \} from "\.\/fiaon-mara-business";/.test(q) && /art: "alternativen" \| "uebergabe"; gp\?: MbGp \| null \}/.test(q), "satzNichtFrei nimmt gp?: MbGp | null (Vertrag mit dem Server, N4b)");
}

console.log(`\n${fehler ? `✗ ${fehler} von ${geprueft} Prüfungen rot.` : `✓ ${geprueft} von ${geprueft} Prüfungen bestanden.`}`);
process.exit(fehler ? 1 : 0);
