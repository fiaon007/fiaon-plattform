// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: KONTO-HILFE JE FELD — E-690, 31.12.2026
//
// Rein: keine Datenbank, kein Netz (fetch wirft). Erfundene Daten (MUSTER VENTURES LLC, Max Mustermann, *.invalid).
//   A  FELDER     jedes Feld ist vollständig, Schlüssel und deutsche Namen je Anbieter einmal, Belegart gesetzt
//   B  GEHEIMES   Passwort, Code, EIN, Ausweis, Geburtsdatum: nur „selbst“, nie ein Wert, kein Text fragt danach
//   C  TEXTE      jeder Hilfetext durch die Wortwand, kein Link, kein Preis, kein anderer Anbieter, nie Revolut, kurz, mit Sie
//   D  ADRESSEN   Firma = US-Adresse, Person = Wohnadresse; bei einer Firma als Kundin nie der Firmensitz als Wohnadresse
//   E  WERTE      US-Datum, Telefon, Beschreibung 80 bis 299 Zeichen, fehlende Werte mit ehrlichem Hinweis
//   F  NACHRICHT  WhatsApp und E-Mail tragen dieselben Sätze, der Firmenwert geht mit, Persönliches nie
//   G  VERLAUF    Zeile → Feld und zurück, für jedes Feld und jeden Fall
//   H  QUELLTEXT  Wege mit denselben Rechten wie die Konto-Mail, kein Blau als Fläche, Rundgang und Neuigkeiten mitgezogen
//
//   env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin node_modules/.bin/tsx scripts/pruef-e690-konto-hilfe.ts   (Exit 1 bei ROT)
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import path from "node:path";

globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;
const F = await import("../shared/fiaon-konto-felder");
const { KONTO_ANBIETER, KONTO_PARTNER, taetigkeitPruefen } = await import("../shared/fiaon-konto-partner");
const { globalWortPruefen } = await import("../shared/fiaon-global-wortregeln");

const WURZEL = path.resolve(import.meta.dirname ?? ".", "..");
const datei = (p: string) => readFileSync(path.join(WURZEL, p), "utf8");
let gut = 0; const rot: string[] = [];
const ok = (b: boolean, text: string, fund: unknown = ""): void => { if (b) { gut++; return; } rot.push(text); console.log(`  ROT   ${text}${fund ? `  →  ${String(typeof fund === "string" ? fund : JSON.stringify(fund)).slice(0, 400)}` : ""}`); };

const EIN_PROBE = "12-3456789";
const voll = F.kontoWerte({
  firma: "MUSTER VENTURES LLC", gesellschaft: { name: "MUSTER VENTURES LLC", gegruendetAm: "2026-11-24", bundesstaat: "DE" }, bundesstaatName: "Delaware",
  plus: { usAdresse: "8 The Green\nSte B\nDover, DE 19901", agentAdresse: "1 Agent Way\nDover, DE 19901", usTelefon: "+13055550142", ein: EIN_PROBE },
  firmaAkte: { art: "privat", strasse: "Musterweg 5", plz: "80331", ort: "München", land: "DE" }, ansprechpartner: { anrede: "Herr", vorname: "Max", nachname: "Mustermann", telefon: "0176 12345678" },
  email: "max@muster.invalid", taetigkeitDe: "Online-Marketing für Handwerker",
});
const leer = F.kontoWerte({ firma: "", gesellschaft: {}, plus: {}, firmaAkte: {}, ansprechpartner: {}, email: "" });

for (const a of KONTO_ANBIETER) {
  const felder = F.KONTO_SCHRITTE[a].flatMap((s) => s.felder), andere = KONTO_ANBIETER.find((x) => x !== a)!;
  // A
  ok(felder.length >= 35, `${a}: genug Felder`, felder.length);
  const doppelt = (l: string[]) => l.filter((x, i) => l.indexOf(x) !== i);
  ok(!doppelt([...felder.map((f) => f.key), ...F.KONTO_WENN.map((f) => f.key)]).length, `${a}: Schlüssel je einmal`, doppelt(felder.map((f) => f.key)));
  ok(!doppelt([...felder.map((f) => f.de), ...F.KONTO_WENN.map((f) => f.titel)]).length, `${a}: deutsche Namen je einmal`, doppelt(felder.map((f) => f.de)));
  for (const f of felder) {
    const wo = `${a}/${f.key}`;
    ok(/^[a-z_]+$/.test(f.key) && [f.en, f.de, f.gemeint, f.eintragen, f.fehler].every((x) => x.trim().length > 1) && f.hilfe.length >= 1 && f.hilfe.length <= 2, `${wo}: vollständig`);
    ok(["amtlich", "31.12."].includes(f.beleg), `${wo}: Beleg`);
    ok((f.quelle === "akte") === !!f.wert && (f.quelle === "fest") === !!f.fest, `${wo}: Quelle passt zum Wert`, [f.quelle, f.wert, f.fest]);
    ok(!f.wertMitschicken || (f.quelle === "akte" && !["wohnadresse", "kundeName", "kundeTelefon", "kundeEmail"].includes(f.wert!)), `${wo}: Persönliches geht nie mit`);
    ok([f.gemeint, f.eintragen, f.fehler].every((x) => x.length <= 170), `${wo}: kurz fürs Team`, [f.gemeint.length, f.eintragen.length, f.fehler.length]);
    // B
    const geheim = /passwor[dt]\b|passwort|(?<!country )\bcode\b|\bEIN\)|2FA|passport$|photo of your id|selfie|liveness|birth|verify your address/i.test(f.en) && f.key !== "ein_beleg" && f.key !== "ausweisart";
    ok(!geheim || (f.quelle === "selbst" && !f.wert && !f.fest && !f.wertMitschicken), `${wo}: Geheimes trägt nur der Kunde ein`, f.quelle);
  }
  // C + F
  for (const key of [...felder.map((f) => f.key), ...F.KONTO_WENN.map((f) => f.key)]) for (const [name, werte] of [["voll", voll], ["leer", leer]] as const) {
    const z = F.kontoHilfeZiel(a, key)!; const N = F.kontoHilfeNachricht({ anbieter: a, ziel: z, kunde: "Herr Mustermann", absender: "Mia Muster", werte });
    const wo = `${a}/${key} (${name})`;
    const eigen = [...N.absaetze, N.vorne, N.schluss, N.betreff].join("\n").split(KONTO_PARTNER[a].name).join("");
    const funde = globalWortPruefen(eigen);
    ok(!funde.length, `${wo}: Wortwand`, funde);
    ok(!/https?:|www\.|\.com|€|\$|\bBonus\b|Cashback|Provision|Vergütung|Honorar|revolut|genehmigt|bewilligt|garantiert|Anwalt/i.test(N.whatsapp.replace(N.kopie ?? "~", "")), `${wo}: kein Link, kein Preis, keine Zusage`, N.whatsapp);
    ok(!KONTO_PARTNER[a].nieErwaehnen.test(`${N.whatsapp}${N.text}${N.betreff}`) && !N.whatsapp.includes(KONTO_PARTNER[andere].name), `${wo}: nennt den anderen Anbieter nicht`);
    ok(!/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]|—|–/u.test(N.whatsapp), `${wo}: ohne Emojis und Gedankenstriche`);
    ok(/\b(Sie|Ihr|Ihre|Ihren|Ihrem|Ihrer|Ihnen)\b/.test(N.absaetze.join(" ")) && !/\b(du|dein|deine|dir|dich)\b/i.test(N.absaetze.join(" ")), `${wo}: gesiezt`);
    ok(N.absaetze.every((x) => x.length <= 330) && N.whatsapp.length <= 1000, `${wo}: kurz genug für WhatsApp`, N.whatsapp.length);
    ok(N.whatsapp.startsWith("Guten Tag Herr Mustermann,\n\nhier ist die Hilfe") && N.whatsapp.endsWith("Mia Muster\nFIAON Global"), `${wo}: Anrede und Gruß`);
    ok(N.absaetze.every((x) => N.whatsapp.includes(x) && N.text.includes(x)), `${wo}: WhatsApp und E-Mail sagen dasselbe`);
    ok(![EIN_PROBE, "Musterweg", "0176", "max@muster"].some((x) => `${N.whatsapp}${N.text}`.includes(x)), `${wo}: nichts Persönliches und keine EIN im Text`);
    if (z.feld?.wertMitschicken && name === "voll") ok(N.kopie === voll[z.feld.wert!].wert && N.whatsapp.includes(`Zum Kopieren:\n${N.kopie}`), `${wo}: der Wert geht zum Kopieren mit`);
    if (!z.feld?.wertMitschicken) ok(N.kopie === null, `${wo}: ohne Wert`);
    // Nach Geheimem darf kein Text fragen.
    ok(!/(schicken|senden|nennen|sagen|schreiben) Sie (mir|uns) (bitte )?(Ihr|das|den|die|Ihre|Ihren) (Passwort|Code|EIN|Steuernummer|Ausweis|Reisepass|Geburtsdatum|Kontonummer)/i.test(N.absaetze.join(" ")), `${wo}: fragt nach nichts Geheimem`);
  }
  // D
  const f = (k: string) => felder.find((x) => x.key === k)!;
  ok(f("firmenadresse").wert === "usAdresse" && f("wohnadresse").wert === "wohnadresse", `${a}: Firma = US-Adresse, Person = Wohnadresse`);
  ok(/US-Adresse/.test(f("firmenadresse").hilfe[0]) && /private Wohnadresse/.test(f("wohnadresse").hilfe[0]) && /gehört hier nicht hinein/.test(f("wohnadresse").hilfe[1]), `${a}: beide Texte erklären die Falle`);
  ok(/03\/14\/1980/.test(f("geburtsdatum").hilfe[1]) && f("geburtsdatum").quelle === "selbst", `${a}: Geburtsdatum in US-Schreibweise`);
  // G
  for (const z of [...felder.map((x) => x.key), ...F.KONTO_WENN.map((x) => x.key)].map((k) => F.kontoHilfeZiel(a, k)!)) for (const weg of ["whatsapp", "mail", "selbst"] as const) {
    const zeile = F.kontoHilfeVerlaufText(a, z, weg), stand = F.kontoHilfeGeschickt([{ text: zeile, am: "2026-12-31T13:00:00Z", von: "Mia Muster" }]);
    ok(Object.keys(stand).length === 1 && stand[`${a}:${z.key}`]?.weg === weg, `${a}/${z.key}: Verlauf ${weg}`, [zeile, stand]);
  }
}
const M = F.KONTO_SCHRITTE.mercury.flatMap((s) => s.felder), feste = (k: string) => M.find((f) => f.key === k)?.fest;
ok(feste("rolle") === "CEO" && feste("anteil") === "100" && feste("us_status") === "Non-Resident" && feste("rechtsform") === "Limited Liability Company" && feste("land") === "United States" && feste("mitarbeiter") === "Just me" && feste("besonderes") === "None of the above", "feste Antworten im Kartenantrag");
ok(M.find((f) => f.key === "arbeitsadresse")?.wert === "wohnadresse", "Arbeitsort = Wohnadresse");
ok(/Guthaben/.test(M.find((f) => f.key === "karte")!.hilfe[1]), "Karte: der Rahmen richtet sich nach dem Guthaben");
ok(F.kontoHilfeZiel("mercury", "gibt_es_nicht") === null && F.kontoHilfeZiel("airwallex", "adressnachweis") === null, "unbekanntes Feld → nichts");
ok(M.filter((f) => F.kontoFeldPasst(f, "address")).length >= 4 && M.some((f) => f.key === "wohnadresse" && F.kontoFeldPasst(f, "live")) && M.some((f) => f.key === "wohnadresse" && F.kontoFeldPasst(f, "residential")), "Suche findet auf Englisch");
ok(M.some((f) => f.key === "geburtsdatum" && F.kontoFeldPasst(f, "geburt")) && !M.some((f) => F.kontoFeldPasst(f, "xyzxyz")), "Suche findet auf Deutsch");

// E
ok(voll.gruendungsdatum.wert === "11/24/2026" && voll.usTelefon.wert === "+1 (305) 555-0142" && voll.usAdresse.wert === "8 The Green, Ste B, Dover, DE 19901, USA", "US-Formate", voll);
ok(voll.wohnadresse.wert === "Musterweg 5, 80331 München, Germany", "Wohnadresse aus der Akte", voll.wohnadresse);
ok(F.kontoWerte({ firma: "X LLC", firmaAkte: { strasse: "Industriestr. 1", plz: "10115", ort: "Berlin", land: "DE", name: "Muster GmbH" } }).wohnadresse.wert === null, "Firmensitz ist nie die Wohnadresse");
ok(F.kontoWerte({ firma: "X LLC", plus: { privatAdresse: "1 Main St" } }).wohnadresse.wert === null, "die private US-Adresse wird nicht als Wohnadresse gezeigt");
const nurAgent = F.kontoWerte({ firma: "X LLC", plus: { agentAdresse: "1 Agent Way\nDover, DE 19901" } });
ok(nurAgent.usAdresse.wert === "1 Agent Way, Dover, DE 19901, USA" && /Registered Agent/.test(nurAgent.usAdresse.hinweis ?? ""), "ohne US-Adresse die des Registered Agent, mit Hinweis", nurAgent.usAdresse);
for (const [name, w] of [["voll", voll], ["leer", leer]] as const) ok(taetigkeitPruefen(w.taetigkeit.wert).ok && w.taetigkeit.wert!.length >= 80 && w.taetigkeit.wert!.length <= 299, `Beschreibung ${name}: 80 bis 299 Zeichen`, w.taetigkeit);
const lang = `MUSTER VENTURES LLC ${"provides marketing services to small companies in Europe and the United States ".repeat(4)}`.slice(0, 299) + ".";
ok(lang.length === 300 && F.kontoWerte({ firma: "MUSTER VENTURES LLC", plus: { taetigkeitEn: lang } }).taetigkeit.wert!.length <= 299, "300 Zeichen passen nicht ins Formular → Vorlage");
ok(Object.entries(leer).every(([k, w]) => k === "taetigkeit" || (w.wert === null && !!w.hinweis)), "Fehlendes bleibt leer, mit Hinweis", leer);
ok(!JSON.stringify(voll).includes(EIN_PROBE), "die EIN steht nicht in den Werten");

// H
const off = datei("server/routes/fiaon-global-bereich.ts"), chef = datei("server/routes/fiaon-chef-global.ts"), srv = datei("server/lib/fiaon-konto-hilfe.ts"), css = datei("client/src/styles/konto-hilfe.css"), tsx = datei("client/src/components/global/KontoHilfe.tsx");
ok((off.match(/konto-hilfe[^\n]*requireAgent/g) ?? []).length === 2 && /konto-hilfe\/:anbieter\/:feld", requireAgent, aktion\("konto-mail"/.test(off), "Office: angemeldet, dieselbe Aktion wie die Konto-Mail");
ok((off.split("E-690 (31.12.2026): KONTO-HILFE")[1]?.split("// ── E-520")[0].match(/z\.beschraenkt/g) ?? []).length === 2, "Office: die beschränkte Sicht bleibt draußen, beim Lesen und beim Senden");
ok((chef.match(/konto-hilfe[^\n]*requireChef\("leitung"\)/g) ?? []).length === 2, "Chefbüro: nur die Leitung");
ok(/kontaktSperreFinden/.test(srv) && /unterwegs\.has/.test(srv) && /sichtbar: false/.test(srv) && /absender: "welcome"/.test(srv), "Server: Kontakt-Sperre, Doppelklick, interner Verlauf, welcome@");
ok(!/#(12284a|1d4ed8|2563eb|3b82f6|0071e3|2b4a7a)/i.test(css) && !/linear-gradient\([^)]*#(1|2|3)[0-9a-f]{1}[0-9a-f]{2}(e|f)/i.test(css), "Stil: kein Blau als Fläche");
ok(!/dangerouslySetInnerHTML/.test(tsx) && /noopener/.test(tsx), "Seite: kein rohes HTML, neues Fenster ohne Rückgriff");
ok(/KontoHilfe basis=/.test(datei("client/src/pages/agent/global-akte.tsx")) && /KontoHilfe basis=/.test(datei("client/src/components/admin/ChefGlobalKunden.tsx")), "Bauteil steht in Akte und Chefbüro");
ok(/\[data-fiaon="konto-hilfe"\]/.test(datei("client/src/pages/agent/rundgaenge.ts")), "Rundgang mitgezogen");
ok(/2026-12-31-e690-konto-hilfe/.test(datei("client/src/pages/agent/updates-data.ts")) && /E-690/.test(datei("CHANGELOG.md")), "Neuigkeiten und Änderungsliste");
ok(/konto_hilfe: "Konto-Hilfe"/.test(datei("client/src/pages/agent/global-logik.ts")), "der Verlauf hat einen deutschen Namen");

console.log(`\n${gut} grün, ${rot.length} rot`);
process.exit(rot.length ? 1 : 0);
