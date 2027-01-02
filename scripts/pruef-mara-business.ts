// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND MARA BUSINESS (E-481, 05.11.2026) — Justins digitale Assistentin für FIAON Global auf WhatsApp
//
//   A  REIN (immer): die sechs Business-Vorlagen (Meta-Regeln, Wortwand, Kopf/Fuß = MB_KOPF/MB_FUSS, Knöpfe → Aktion),
//      WhatsApp-Link mit Kennung (hin und zurück), die Business-Wand (Privat-Links/-Wörter, Bank-Satz, Zinszahl, Zusage,
//      „ohne Sicherheiten“, Steuer, Emoji, Vorstellung), feste Sätze und Musterdialoge durch beide Wände, Willkommens-Mail
//      mit/ohne WhatsApp-Zeile, Opt-in-Satz, Handynummern, Quelltext-Wände (Eingang, Haken, Versand, Takt, Kasse).
//      E-556 (08.12.2026): die neuen Vorlagen …_v2 (alte Wortlaute unverändert), feste Sätze ohne Gesprächsperson BYTE-GLEICH
//      wie vorher, Fakten/Grenzen/Muster nur aus festen Sätzen je Land, die strengere Wand, A10 Gesprächsperson (Sätze,
//      Auftrag, Wand, Länder, Vorlagen-Weiche, Quelltext). Erfundene Gesprächsperson: „Erika Beispiel“.
//      E-556 Runde 2 (N4a, Gegenprüfung K10/K17/T9): A10 Gegenproben der Wand (Gedankenstrich, Komma, Einschub); A11 englische
//      Fassungen der festen Sätze in Wissen/Grenzen/Muster/Auftrag, Weg zum Angebot und Sonderwege, kein Regex-Literal mit u/s/y.
//      E-556 Runde 3 (09.12.2026, Gegenprüfung 2): A10 die acht Sätze „Name, Satzzeichen, er/he“ (T2-3) und Quelltext (T2-4, K2-14);
//      A12 anderes Land nur Schritt 1 und 2 (K2-5), Übergabe-Sätze mit „Justin Schwarzott“ (K2-11), „priority handling“ (K2-12),
//      Grenze zum Honorarrechner (T2-11), Land zuerst aus der Anfrage (K2-14), Person des Termins in Auftrag und Wand (T2-4).
//   B  LOKALE DATENBANK (DATABASE_URL auf 127.0.0.1:54329/fiaon_pruefstand…, WEGWERF-KOPIE): Business-Eingang (Kennung,
//      offene Anfrage, „FIAON Global“) → nie ein Privat-Lead; zahlender Privatkunde → Privat-Mara; Welten-Sperre der Vorlagen;
//      Weg merken (Daniels Auftrag zu, Nachfass-Stopp).
//   C  ECHTE KI (--ki, ohne Versand, ohne Datenbank-Schreiben außer der Kostenzeile in der lokalen DB): 20 echte Fragen von
//      Business-Leads gegen das tragende Modell (OpenAI, Schlüssel nur im Speicher über die Render-API) — jede Antwort durch
//      Hauswand + Business-Wand; Ausgabe zum Lesen.
//
//   env -i HOME="$HOME" PATH="$PATH" TZ=Europe/Berlin CRONS=aus node_modules/.bin/tsx scripts/pruef-mara-business.ts          (A)
//   createdb -h 127.0.0.1 -p 54329 -U fiaon -T fiaon_pruefstand fiaon_pruefstand_mb; dann mit
//     DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_mb?sslmode=disable' … (A + B) [--ki] (A + B + C), danach dropdb.
//
// Repo öffentlich: nur erfundene Menschen (*.example), Nummern aus dem Prüfbereich (+49 1550 …).
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { feinstrich } from "../client/src/lib/feinstrich";
import { haussatz } from "../client/src/components/site/global/haussatz";

if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
const URL_DB = String(process.env.DATABASE_URL);
const LOKAL_DB = /@(127\.0\.0\.1|localhost):54329\/fiaon_pruefstand[A-Za-z0-9_]*(\?|$)/.test(URL_DB);
const KI = process.argv.includes("--ki");
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "WHATSAPP_TOKEN", "META_APP_SECRET", "META_SYSTEM_TOKEN", "DATABASE_URL_EXTERN", "GMAIL_SERVICE_ACCOUNT_JSON"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft nur ohne Schlüssel und nur gegen eine lokale Datenbank.`); process.exit(3); }
}
if (String(process.env.CRONS ?? "").toLowerCase() !== "aus") { console.error("ABBRUCH: bitte mit CRONS=aus starten."); process.exit(3); }

let geprueft = 0, fehler = 0;
const ok = (b: unknown, t: string) => { geprueft++; if (!b) { fehler++; console.log(`  ✗ ${t}`); } };
const gleich = (ist: unknown, soll: unknown, t: string) => ok(ist === soll, `${t} — ist: ${JSON.stringify(ist)}, soll: ${JSON.stringify(soll)}`);
const abschnitt = (t: string) => console.log(`\n── ${t}`);
const lies = (p: string) => readFileSync(p, "utf8");

const MB = await import("../shared/fiaon-mara-business");
const LT = await import("../shared/fiaon-lead-texte");
const ER = await import("../shared/fiaon-whatsapp-erlaubnis");
const GLT = await import("../shared/fiaon-global-lead-texte");
const TAKT = await import("../shared/fiaon-lead-takt");
// E-556: die festen Sätze (eine Quelle) und die Hauswand der Kundentexte.
const { satz: festerSatz, weitererSatz, GELD_ZURUECK: GZ, SAETZE_BETRAEGE: SB } = await import("../shared/fiaon-global-saetze");
const { wandPruefen } = await import("../shared/fiaon-wortverbote");

// ═══ A ═════════════════════════════════════════════════════════════════════
abschnitt("A1 Die Business-Vorlagen (sechs freigegebene + E-556: vier neue Fassungen mit der Gesprächsperson)");
// E-556 Runde 2: dazu fiaon_gl_willkommen_v2 und fiaon_gl_nachfrage_v2 (Teil N4b, shared/fiaon-lead-texte.ts) — dieselben Prüfungen wie
// jede Business-Vorlage (Kopf/Fuß, Platzhalter, Hauswand, Business-Wand, Knöpfe mit Aktion); Weiche und Takt prüft N4b selbst.
const NAMEN = ["fiaon_gl_willkommen", "fiaon_gl_termin", "fiaon_gl_erinnerung", "fiaon_gl_nicht_erreicht", "fiaon_gl_nachfrage", "fiaon_gl_antwort", "fiaon_gl_termin_v2", "fiaon_gl_erinnerung_v2", "fiaon_gl_willkommen_v2", "fiaon_gl_nachfrage_v2"];
const { sendePruefung } = await import("../server/lib/fiaon-whatsapp");
for (const n of NAMEN) {
  const v = LT.WA_VORLAGEN.find((x) => x.name === n);
  ok(!!v, `${n}: steht im Register (wird eingereicht)`);
  if (!v) continue;
  gleich(v.kopf, MB.MB_KOPF, `${n}: Kopf = MB_KOPF`);
  gleich(v.fuss, MB.MB_FUSS, `${n}: Fuß = MB_FUSS`);
  ok((v.fuss ?? "").length <= 60 && (v.kopf ?? "").length <= 60, `${n}: Kopf und Fuß höchstens 60 Zeichen`);
  ok(!v.kopfBild && !LT.WA_VORLAGEN.some((x) => x.varianteVon === n), `${n}: bewusst ohne Bildfassung`);
  ok(v.knoepfe.every((k) => k.text.length <= 25), `${n}: Knöpfe höchstens 25 Zeichen`);
  ok(!/^\s*\{\{/.test(v.text) && !/\}\}\s*[.!?]?\s*$/.test(v.text), `${n}: keine Variable am Anfang oder Ende`);
  gleich(v.beispiele.length, (v.text.match(/\{\{\d\}\}/g) ?? []).length, `${n}: ein Beispiel je Variable`);
  let gefuellt = v.text;
  v.beispiele.forEach((b, i) => { gefuellt = gefuellt.replace(`{{${i + 1}}}`, b); });
  const funde = sendePruefung(gefuellt);
  ok(funde.length === 0, `${n}: Hauswand grün (${funde.join(" · ")})`);
  ok(!/berat/i.test(v.text) && !/kredit|limit|schufa|bonit|antrag/i.test(v.text), `${n}: kein „Beratung“, nichts aus der Privat-Welt`);
  ok(MB.businessWand(gefuellt, { ersteAntwort: false }).length === 0, `${n}: Business-Wand grün (${MB.businessWand(gefuellt, { ersteAntwort: false }).join(" · ")})`);
  // E-556 Runde 2: die Fassungen mit der Gesprächsperson bestehen die Wand auch MIT gp (nie „Herr Schwarzott führt/hat frei“).
  if (/_v2$/.test(n)) {
    const mitGp = MB.businessWand(gefuellt, { ersteAntwort: false, gp: { name: "Erika Beispiel" } });
    ok(mitGp.length === 0 && gefuellt.includes("Erika Beispiel"), `${n}: nennt die Gesprächsperson, Business-Wand mit Gesprächsperson grün (${mitGp.join(" · ")})`);
  }
  for (const k of v.knoepfe.filter((x) => x.typ === "QUICK_REPLY")) {
    ok(!!MB.knopfAktion(k.text) || k.text === "Keine Nachrichten mehr", `${n}: Knopf „${k.text}“ hat eine Aktion`);
  }
  ok(v.text.length <= 1024, `${n}: höchstens 1.024 Zeichen`);
}
const willk = LT.WA_VORLAGEN.find((x) => x.name === "fiaon_gl_willkommen")!;
ok(/digitale Assistentin von Justin Schwarzott/.test(willk.text), "Begrüßung stellt Mara als digitale Assistentin vor (KI-VO Art. 50)");
ok(/Finanzmarkt/.test(willk.text) && /individuell/.test(willk.text), "Begrüßung trägt den Pitch und „individuell“");
gleich(willk.knoepfe.map((k) => MB.knopfAktion(k.text)?.art === "weg" ? (MB.knopfAktion(k.text) as any).weg : null).join(","), "telefon,mail,whatsapp", "Begrüßung: drei Wege");
gleich(willk.kategorie, "MARKETING", "Begrüßung als Marketing eingereicht (ehrlich)");
const ne = LT.WA_VORLAGEN.find((x) => x.name === "fiaon_gl_nicht_erreicht")!;
ok(ne.knoepfe.some((k) => k.typ === "URL" && k.url === "https://fiaon.com/g/{{1}}" && /\/g\/[A-Za-z0-9]{10}$/.test(String(k.beispiel))), "„nicht erreicht“: Link-Knopf mit persönlichem Code");
ok(require_istStopp("Keine Nachrichten mehr"), "„Keine Nachrichten mehr“ ist ein STOPP");
ok(LT.WA_VORLAGEN[0].name === "fiaon_kk_anfrage", "WA_VORLAGEN[0] bleibt der Privat-Erstkontakt (alte Prüfstände)");
// E-556 (08.12.2026): Die freigegebenen Vorlagen nennen Justin — ihr Wortlaut bleibt, wie Meta ihn freigab (sonst frischte
// „Einreichen“ sie auf, und sie stünden wieder in Prüfung). Die neuen Fassungen nennen die Gesprächsperson als {{2}}.
{
  const { createHash } = await import("node:crypto");
  const hash = (n: string) => { const v = LT.WA_VORLAGEN.find((x) => x.name === n)!; return createHash("sha256").update(`${v.kopf ?? ""}|${v.text}|${v.fuss ?? ""}`).digest("hex").slice(0, 16); };
  const FREIGEGEBEN: Record<string, string> = {
    fiaon_gl_willkommen: "47225553f0eb088c", fiaon_gl_termin: "0d56760d4dfe20a9", fiaon_gl_erinnerung: "6eb4a13efd981f9f",
    fiaon_gl_nicht_erreicht: "bbc9bfc56416d243", fiaon_gl_nachfrage: "adfd90cafc1aedf5", fiaon_gl_antwort: "1d5d5e2a0d431b74",
  };
  for (const [n, h] of Object.entries(FREIGEGEBEN)) gleich(hash(n), h, `${n}: Wortlaut wie bei Meta freigegeben (nie umtexten — neue Fassung _v2)`);
  for (const [alt, neu] of [["fiaon_gl_termin", "fiaon_gl_termin_v2"], ["fiaon_gl_erinnerung", "fiaon_gl_erinnerung_v2"]] as const) {
    const va = LT.WA_VORLAGEN.find((x) => x.name === alt)!, vn = LT.WA_VORLAGEN.find((x) => x.name === neu)!;
    ok(/Ihr Erstgespräch mit \{\{2\}\}/.test(vn.text) && !/Schwarzott/.test(vn.text), `${neu}: „Ihr Erstgespräch mit {{2}}“, nennt Justin nicht`);
    gleich((vn.text.match(/\{\{\d\}\}/g) ?? []).join(","), "{{1}},{{2}},{{3}}", `${neu}: {{1}} Anrede, {{2}} Gesprächsperson, {{3}} Zeit`);
    ok(!/\b(?:er|sie)\s+ruft\b/i.test(vn.text) && /Sie werden zur vereinbarten Zeit angerufen|Passt Ihnen die Zeit weiterhin/.test(vn.text), `${neu}: kein Pronomen geraten`);
    gleich(JSON.stringify(vn.knoepfe), JSON.stringify(va.knoepfe), `${neu}: dieselben Knöpfe wie ${alt} (dieselben Aktionen)`);
    gleich(vn.kategorie, va.kategorie, `${neu}: Kategorie wie ${alt}`);
    ok(!vn.nachfolgerVon && !vn.varianteVon, `${neu}: kein nachfolgerVon — andere Platzhalter, waSenden ersetzt ${alt} nie still`);
    gleich(LT.vorlageFassungen(alt).join(","), alt, `${alt}: geht weiter unter eigenem Namen (keine stille Ablösung durch ${neu})`);
    ok(!LT.vorlageNutzbar(neu, new Set([alt])) && LT.vorlageNutzbar(neu, new Set([neu])), `${neu}: nutzbar erst mit eigener Freigabe bei Meta`);
  }
}

function require_istStopp(t: string): boolean {
  const k = String(t).trim();
  return /^(keine\s+nachrichten(\s+mehr)?|stopp?|stop)$/i.test(k);
}

abschnitt("A2 WhatsApp-Link mit Kennung");
const code = "Ab3dEf7hJk";
const link = MB.waGlobalLink("+49 151 0000 0000", code)!;
ok(link.startsWith("https://wa.me/4915100000000?text="), "Link zur Nummer, nur Ziffern");
const satz = decodeURIComponent(link.split("text=")[1]);
gleich(MB.kennungAusText(satz), code, "Kennung kommt aus dem fertigen Satz zurück");
ok(MB.istGlobalEinstieg(satz), "der Satz nennt „FIAON Global“");
gleich(MB.kennungAusText("Guten Tag (Anfrage zu kurz)"), null, "kaputte Kennung → null");
gleich(MB.waGlobalLink("", code), null, "ohne Nummer kein Link");
ok(!MB.waGlobalSatz(null).includes("Anfrage"), "ohne Kennung kein Klammer-Rest");
ok(MB.istGlobalEinstieg(MB.waGlobalSatz(null, "en")), "englischer Satz nennt FIAON Global");

abschnitt("A3 Die Business-Wand");
const wand = (t: string, erste = false) => MB.businessWand(t, { ersteAntwort: erste });
ok(wand("Ihren Antrag finden Sie unter fiaon.com/antrag").length > 0, "Privat-Link fliegt");
ok(wand("Ihre Kreditkarte ist bald da.").length > 0, "Privat-Wort fliegt");
ok(wand("Über den Rahmen entscheidet die Bank.").length > 0, "Bank-Satz fliegt (E-468)");
ok(wand("Sie zahlen dort nur 3,5 % Zinsen.").length > 0, "Zinszahl fliegt");
ok(wand("Sie bekommen garantiert eine Finanzierung.").length > 0, "Zusage fliegt");
ok(wand("Das geht ohne Sicherheiten.").length > 0, "„ohne Sicherheiten“ fliegt");
ok(wand("In den USA geht das meist ohne hohe Sicherheiten.").length === 0, "„meist ohne hohe Sicherheiten“ darf");
ok(wand("So sparen Sie Steuern.").length > 0, "Steuer-Versprechen fliegt");
ok(wand("Sehr gern 😊").length > 0, "Emoji fliegt");
ok(wand("Sehr gern, Herr Muster.", true).length > 0, "erste Antwort ohne Vorstellung fliegt");
ok(wand("Ich bin Mara, die digitale Assistentin von Justin Schwarzott. Sehr gern, Herr Muster.", true).length === 0, "erste Antwort mit Vorstellung darf");
// E-556 (08.12.2026): Vorher galt „Wir arbeiten zum Festpreis; welches Paket passt, klärt Herr Schwarzott im Gespräch.“ als saubere
// Antwort — seit dem einen Produkt (E-510) fliegt sie (Festpreis, Paket). Sauber ist jetzt ein Satz aus den festen Sätzen.
ok(wand("Wir arbeiten zum Festpreis; welches Paket passt, klärt Herr Schwarzott im Gespräch.").length > 0, "E-556: der alte Paket-Satz fliegt (Festpreis, Paket)");
ok(wand("Ihr Honorar steht als Betrag in Ihrem Angebot, bevor Sie unterzeichnen. Alles Weitere klären wir im Erstgespräch.").length === 0, "saubere Antwort darf (E-556: fester Satz statt Festpreis)");
ok(MB.vorstellungVoran("Sehr gern.").startsWith("Ich bin Mara"), "Vorstellung wird vorangestellt, wenn sie fehlt");

abschnitt("A4 Feste Sätze (ohne Gesprächsperson byte-gleich wie vor E-556), Musterdialoge und Auftrag");
const zeiten = ["Donnerstag, 12.11., 14:00 Uhr", "Freitag, 13.11., 16:30 Uhr", "Montag, 16.11., 09:00 Uhr"];
const saetze = [
  MB.satzWegMail("max@muster.example"), MB.satzWegMail(null), MB.satzWegWhatsapp(), MB.satzTelefon(zeiten, "https://fiaon.com/g/Ab3dEf7hJk"),
  MB.satzTelefon([], null), MB.satzSpaeter(), MB.satzPasst(zeiten[0]), MB.satzGebucht(zeiten[0]), MB.satzUebergabe(),
  MB.satzWegMail("max@muster.example", true), MB.satzWegWhatsapp(true), MB.satzTelefon(zeiten, null, true), MB.satzGebucht(zeiten[0], true),
  MB.satzErinnerung(zeiten[0]), MB.satzErinnerung(zeiten[0], true), MB.satzAntwortHier(), MB.satzAntwortHier(true), MB.satzUebergabe(true),
];
for (const s of saetze) {
  const f = [...sendePruefung(s, { namen: [] }), ...wand(s)];
  ok(f.length === 0, `Satz „${s.slice(0, 50)}…“ grün (${f.join(" · ")})`);
}
ok(/oder Montag/.test(MB.satzTelefon(zeiten, null)), "drei Zeiten mit „oder“ verbunden");
// E-556: Ohne Gesprächsperson (Justin führt) BYTE-GLEICH wie vor E-556 — die Zeichenketten unten sind die Ausgaben vom 08.12.2026
// vor dem Umbau (Stand 5a2010e6), einmal gelesen und fest eingetragen. Die Erinnerung stand bis dahin getippt im Takt des Servers.
{
  const L = "https://fiaon.com/g/Ab3dEf7hJk";
  const D = "Donnerstag, 12.11., 14:00 Uhr", F = "Freitag, 13.11., 16:30 Uhr", M = "Montag, 16.11., 09:00 Uhr";
  const ALT: [string, string][] = [
    [MB.satzTelefon([], null), "Sehr gern. Herr Schwarzott meldet sich persönlich bei Ihnen, um eine Zeit abzustimmen."],
    [MB.satzTelefon([], null, true), "Of course. Mr Schwarzott will get in touch with you personally to arrange a time."],
    [MB.satzTelefon([], L), `Sehr gern. Herr Schwarzott meldet sich persönlich bei Ihnen, um eine Zeit abzustimmen. Oder wählen Sie selbst eine Zeit: ${L}`],
    [MB.satzTelefon([], L, true), `Of course. Mr Schwarzott will get in touch with you personally to arrange a time. You can also choose a time here: ${L}`],
    [MB.satzTelefon([D], null), `Sehr gern. Herr Schwarzott hat zum Beispiel ${D} frei. Was passt Ihnen am besten?`],
    [MB.satzTelefon([D], null, true), `Of course. Mr Schwarzott has time on ${D} (German time). Which suits you best?`],
    [MB.satzTelefon([D], L), `Sehr gern. Herr Schwarzott hat zum Beispiel ${D} frei. Was passt Ihnen am besten? Oder wählen Sie selbst: ${L}`],
    [MB.satzTelefon([D], L, true), `Of course. Mr Schwarzott has time on ${D} (German time). Which suits you best? You can also choose yourself: ${L}`],
    [MB.satzTelefon([D, F], null), `Sehr gern. Herr Schwarzott hat zum Beispiel ${D} oder ${F} frei. Was passt Ihnen am besten?`],
    [MB.satzTelefon([D, F], null, true), `Of course. Mr Schwarzott has time on ${D}, ${F} (German time). Which suits you best?`],
    [MB.satzTelefon([D, F, M], L), `Sehr gern. Herr Schwarzott hat zum Beispiel ${D}, ${F} oder ${M} frei. Was passt Ihnen am besten? Oder wählen Sie selbst: ${L}`],
    [MB.satzTelefon([D, F, M], L, true), `Of course. Mr Schwarzott has time on ${D}, ${F}, ${M} (German time). Which suits you best? You can also choose yourself: ${L}`],
    [MB.satzTelefon(["A", "B", "C", "D"], null), "Sehr gern. Herr Schwarzott hat zum Beispiel A, B oder C frei. Was passt Ihnen am besten?"],
    [MB.satzTelefon(["A", "B", "C", "D"], null, true), "Of course. Mr Schwarzott has time on A, B, C (German time). Which suits you best?"],
    [MB.satzPasst(null), "Wunderbar, dann ruft Herr Schwarzott Sie wie vereinbart an."],
    [MB.satzPasst(null, true), "Wonderful, then Mr Schwarzott will call you."],
    [MB.satzPasst(D), `Wunderbar, dann ruft Herr Schwarzott Sie ${D} an.`],
    [MB.satzPasst(D, true), `Wonderful, then Mr Schwarzott will call you ${D}.`],
    [MB.satzGebucht(D), `Ist eingetragen: Ihr Gespräch mit Herrn Schwarzott ${D}. Er ruft Sie zur vereinbarten Zeit an, vorbereiten müssen Sie nichts.`],
    [MB.satzGebucht(D, true), `Done — your call with Mr Schwarzott is booked: ${D} (German time). He will call you then; you do not need to prepare anything.`],
    [MB.satzErinnerung(D), `Eine kurze Erinnerung: Ihr Gespräch mit Herrn Schwarzott ist morgen, ${D}. Passt Ihnen die Zeit weiterhin?`],
    [MB.satzErinnerung(D, true), `A short reminder: your call with Mr Schwarzott is tomorrow, ${D}. Does the time still suit you?`],
    [MB.satzUebergabe(), "Danke, das gebe ich direkt an Herrn Schwarzott weiter. Er meldet sich persönlich bei Ihnen."],
    [MB.satzUebergabe(true), "Thank you, I have passed this on to Mr Schwarzott. He will get back to you personally."],
    // E-556 Runde 3 (K2-11): „Ja, bitte“ auf fiaon_gl_antwort — stand bis dahin getippt im Server; ohne gp dieselben Zeichen.
    [MB.satzAntwortHier(), "Danke, Herr Schwarzott schickt Ihnen seine Antwort hier."],
    [MB.satzAntwortHier(true), "Thank you, Mr Schwarzott will send you his answer here."],
    [MB.satzWegMail("max@muster.example"), "Sehr gern. Herr Schwarzott schreibt Ihnen persönlich per E-Mail an max@muster.example. Wenn zwischendurch eine kurze Frage aufkommt, bin ich hier für Sie da."],
    [MB.wegText("telefon"), "Telefonat mit Justin Schwarzott"], [MB.wegText("mail"), "per E-Mail mit Justin Schwarzott"], [MB.wegText("whatsapp"), "auf WhatsApp mit Mara"],
  ];
  for (const [ist, soll] of ALT) gleich(ist, soll, "ohne Gesprächsperson byte-gleich wie vor E-556");
  // null und „nicht übergeben“ sind dasselbe: Justin führt.
  ok(MB.satzTelefon([D], L, false, null) === MB.satzTelefon([D], L) && MB.satzPasst(D, true, null) === MB.satzPasst(D, true)
    && MB.satzGebucht(D, false, null) === MB.satzGebucht(D) && MB.satzErinnerung(D, true, null) === MB.satzErinnerung(D, true)
    && MB.satzUebergabe(false, null) === MB.satzUebergabe() && MB.satzUebergabe(true, null) === MB.satzUebergabe(true)
    && MB.satzAntwortHier(false, null) === MB.satzAntwortHier() && MB.satzAntwortHier(true, null) === MB.satzAntwortHier(true), "gp null = Justin führt (wie nicht übergeben)");
}
// E-556: Musterdialoge (Kosten, Kredit, USA-Reise, Steuern, seriös) — nur feste Sätze, für jedes Land durch alle Wände.
// E-556 Runde 2: über new RegExp(…, "iu") statt als Literal mit Flag „u“ (in N4a-Dateien steht kein Literal mit u/s/y — A11 prüft das).
const KREDIT_AT = new RegExp(String.raw`(?<![\p{L}])(?:\p{L}*finanz\p{L}*|\p{L}*auszahl\p{L}*|\p{L}*kapital\p{L}*|\p{L}*kont(?:o|en)\p{L}*|\p{L}*karte\p{L}*|\p{L}*kredit\p{L}*|unternehmensberat\p{L}*)(?![\p{L}])`, "iu");
for (const land of ["DE", "CH", "AT", "ANDERES", null] as const) {
  const muster = MB.mbMuster(land);
  gleich(muster.map((m) => m.kunde).join(" | "), "Was kostet das? | Bekomme ich damit sofort einen Kredit? | Muss ich dafür in die USA? | Spare ich damit Steuern? | Ist das seriös?", `Muster ${land}: Kosten, Kredit, USA-Reise, Steuern, seriös`);
  for (const m of muster) {
    const f = [...sendePruefung(m.mara, { namen: [] }), ...MB.businessWand(m.mara, { ersteAntwort: false, land }),
      ...wandPruefen(m.mara).filter((w) => w.art !== "floskel").map((w) => `${w.art}: ${w.treffer}`)];
    ok(f.length === 0 && m.mara.length <= 900, `Muster ${land} „${m.kunde}“ grün, höchstens 900 Zeichen (${f.join(" · ")})`);
    ok(!/Festpreis|Paket|Team vor Ort|Express|Partner-Steuerberater|Partner-Anwält|kostenlos|Herr Schwarzott/.test(m.mara), `Muster ${land} „${m.kunde}“: kein Festpreis/Paket/Team vor Ort/Express/Partner-Fachleute/„Herr Schwarzott“`);
    if (land === "AT" || land === null) ok(!KREDIT_AT.test(m.mara) && !/\d\s?€/.test(m.mara), `Muster ${land} „${m.kunde}“: ohne Finanzierung, Kapital, Konto, Karte, Betrag`);
    if (land === "CH") ok(!/Konto|Konten|Karte/i.test(m.mara), `Muster CH „${m.kunde}“: ohne Konto und Karte`);
  }
}
gleich(JSON.stringify(MB.MB_MUSTER), JSON.stringify(MB.mbMuster("DE")), "MB_MUSTER = Fassung Deutschland");
ok(MB.mbMuster("DE")[0].mara.startsWith(festerSatz("S12")) && MB.mbMuster("AT")[0].mara.startsWith(weitererSatz("HONORAR-AT")), "Kosten: Deutschland S12, Österreich HONORAR-AT (ohne Betrag)");
ok(MB.mbMuster("DE")[4].mara.includes(festerSatz("S7")) && MB.mbMuster("DE")[4].mara.includes(GZ.de.mittel[0]) && !MB.mbMuster("AT")[4].mara.includes(festerSatz("S7")), "seriös: Deutschland mit S7 und Frist-Zeile, Österreich ohne");
ok(!("mbAbPreis" in MB), "E-556: mbAbPreis (kleinster Paketpreis) ist weg");
const auftrag = MB.businessAuftrag({ anrede: "Herr Muster", firma: "Muster GmbH", antworten: ["Was planen Sie? — Beides"], weg: null, termin: null,
  freieZeiten: zeiten, link: "https://fiaon.com/g/Ab3dEf7hJk", ersteAntwort: true, englisch: false, erzaehlt: [], anweisung: null, land: "DE" });
ok(/digitale Assistentin von Justin Schwarzott/.test(auftrag) && /Pflicht/.test(auftrag), "Auftrag: Vorstellung in der ersten Antwort ist Pflicht");
ok(/Finanzmarkt/.test(auftrag) && /Erstgespräch/.test(auftrag), "Auftrag: Pitch und Erstgespräch");
ok(/Gespräch/.test(auftrag) && /Nie das Wort „Beratung“/.test(auftrag), "Auftrag: „Gespräch“ statt „Beratung“");
ok(/nie von „dem Team“/.test(auftrag), "Auftrag (Justin führt): Mara spricht von Herrn Schwarzott, nicht vom Team");
ok(!/\{\{ab\}\}/.test(auftrag) && auftrag.includes(SB.de.honorarAuftrag) && auftrag.includes(festerSatz("S12")), "Auftrag: Beträge nur über S12 (aus SAETZE_BETRAEGE), kein Paketpreis");
ok(auftrag.includes("Donnerstag, 12.11., 14:00 Uhr"), "Auftrag: freie Zeiten stehen drin");
// E-556: verbotene Wörter nur in den Verboten selbst (in „…“) — kein „Beratung“, kein Festpreis/Paket/Team vor Ort/Express im Auftrag.
const ohneZitate = (t: string) => t.replace(/„[^“]*“/g, "");
ok(!/\bberat(?:ung|en)\b/i.test(ohneZitate(auftrag)) && !/Die Beratung selbst macht/.test(auftrag), "Auftrag: kein „Beratung“ mehr (außer im Verbot selbst)");
ok(!/Festpreis|Einmalpreis|\bPaket|Team vor Ort|\bExpress\b|kostenlos|Partner-Steuerberater|Partner-Anwält|Kartenleiter|bessere Zinsen|Bankunterschrift/.test(ohneZitate(auftrag)), `Auftrag: kein Festpreis, Paket, Team vor Ort, Express, Partner-Fachleute, Kartenleiter, keine alte Verkaufsgeschichte (${(/Festpreis|Einmalpreis|\bPaket|Team vor Ort|\bExpress\b|kostenlos|Partner-Steuerberater|Partner-Anwält|Kartenleiter|bessere Zinsen|Bankunterschrift/.exec(ohneZitate(auftrag)) ?? [""])[0]})`);

abschnitt("A5 Willkommens-Mail (E-476) mit der Wahl");
const wEin: any = {
  sprache: "de", name: "Max Muster", kanal: "meta", antworten: [], mitNachricht: false, oesterreich: false, bestandskunde: false,
  link: { url: "https://fiaon.com/g/Ab3dEf7hJk", anzeige: "fiaon.com/g/Ab3dEf7hJk" }, eingangAm: new Date(), jetzt: new Date(),
  ruf: { kollege: null, art: "persoenlich" },
};
const ohne = GLT.willkommenText(wEin);
const mit = GLT.willkommenText({ ...wEin, whatsapp: { url: link } });
ok(!GLT.leadMailKlartext(ohne).includes("WhatsApp"), "ohne Link: keine WhatsApp-Zeile (alter Wortlaut)");
ok(GLT.leadMailKlartext(mit).includes("Lieber schriftlich?") && GLT.leadMailKlartext(mit).includes(link), "mit Link: die Wahl „lieber schriftlich“ mit WhatsApp-Link");
ok(GLT.platzhalterWache(GLT.leadMailKlartext(mit)).length === 0, `W mit WhatsApp-Zeile: Platzhalter-Wache grün (${GLT.platzhalterWache(GLT.leadMailKlartext(mit)).join(" · ")})`);
ok(/Message Mara on WhatsApp/.test(GLT.leadMailKlartext(GLT.willkommenText({ ...wEin, sprache: "en", whatsapp: { url: link } })).concat(JSON.stringify(GLT.willkommenText({ ...wEin, sprache: "en", whatsapp: { url: link } }).bloecke))), "englische Fassung");

abschnitt("A6 Opt-in-Satz, Nummern, Ereignisse");
ok(/WhatsApp/.test(ER.GLOBAL_WA_HINWEIS.de) && /FIAON LTD/.test(ER.GLOBAL_WA_HINWEIS.de) && /STOPP/.test(ER.GLOBAL_WA_HINWEIS.de), "Opt-in-Satz nennt WhatsApp, FIAON LTD und STOPP");
ok(/WhatsApp/.test(ER.GLOBAL_WA_HINWEIS.en) && /FIAON LTD/.test(ER.GLOBAL_WA_HINWEIS.en), "Opt-in-Satz englisch");
ok(ER.globalWaHinweisGezeigt(ER.GLOBAL_WA_HINWEIS.de) && !ER.globalWaHinweisGezeigt("irgendwas"), "nur der wortgleiche Satz zählt");
// Der Satz muss auch so ankommen dürfen, wie ihn die Seite zeigt: mit gesetztem Strich (E-699) und auf der feinen Startseite (E-698).
for (const s of ["de", "en"] as const) {
  ok(ER.globalWaHinweisGezeigt(feinstrich(ER.GLOBAL_WA_HINWEIS[s])) && ER.globalWaHinweisGezeigt(haussatz(feinstrich(ER.GLOBAL_WA_HINWEIS[s]))), `der Server erkennt das Ja auch mit festem Leerzeichen (${s})`);
}
const { anfrageNummer, zeitText } = await import("../server/lib/fiaon-mara-business");
gleich(anfrageNummer("0151 23456789"), "4915123456789", "deutsche Handynummer");
gleich(anfrageNummer("+49 30 1234567"), null, "deutsches Festnetz → kein WhatsApp");
gleich(anfrageNummer("+43 664 1234567"), "436641234567", "österreichische Handynummer");
gleich(anfrageNummer("+41 79 123 45 67"), "41791234567", "Schweizer Handynummer");
gleich(zeitText("2026-11-12", "14:00"), "Donnerstag, 12.11., 14:00 Uhr", "Zeit-Text");
gleich(TAKT.auftragNachEreignis("weg_mail" as any), "schliessen", "Wahl E-Mail schließt Daniels Anruf-Auftrag");
// 16.11.2026 (Befund 10.11.): WhatsApp ist kein Termin — Daniels Anruf-Auftrag bleibt offen (Vermerk + Wiedervorlage), bis Mara bucht.
gleich(TAKT.auftragNachEreignis("weg_whatsapp" as any), "offen_lassen", "Wahl WhatsApp lässt Daniels Anruf-Auftrag offen, bis ein Termin steht");

abschnitt("A7 Quelltext-Wände");
const wa = lies("server/lib/fiaon-whatsapp.ts");
const mara = lies("server/lib/fiaon-whatsapp-mara.ts");
const mbs = lies("server/lib/fiaon-mara-business.ts");
const routen = lies("server/routes.ts");
ok((wa.match(/businessEingang\(nummer/g) ?? []).length === 2, "Eingang + Nachziehen: Business-Kontakt vor leadAusEingang");
ok(wa.indexOf("businessEingang(nummer, text, lauf)") < wa.indexOf("gehoert = await leadAusEingang(nummer, text)"), "Eingang: Business zuerst, sonst Privat-Lead");
ok(/vorlageWeltSperre\(/.test(wa), "waSenden: Welten-Sperre vor jeder Vorlage");
const iStopp = mara.indexOf('handlung: "WhatsApp-Stopp bestätigt');
const iHaken = mara.indexOf("mb.maraBusinessAntwortet(");
const iJa = mara.indexOf("SEINE ANTWORT AUF DIE FRAGE NACH DEM JA ZUM ANRUF");
const iE272 = mara.indexOf("if (personId && !nurPruefung && await globalKundeWa(Number(personId)))");
ok(iE272 > 0 && iE272 < iStopp && iStopp < iHaken && iHaken < iJa, "Haken: nach Global-Kunde (E-272) und STOPP, vor allem Privaten (ARAS-Ja)");
ok(/tageslauf\('wa_global_takt'/.test(routen) && /wa_global_takt:\s*\{/.test(lies("server/lib/fiaon-crons.ts")), "Takt registriert und im Verzeichnis der Läufe");
ok(/"mara-business": "menschen"/.test(lies("shared/fiaon-ki-kasse.ts")), "KI-Kasse: Topf „Antworten an Menschen“");
ok(!/fiaon_radar_firmen/.test(mbs), "Mara Business schreibt nie in den Firmen-Radar");
ok(/vorlageNutzbar\(n, frei\)/.test(mbs), "Takt: Vorlagen erst nach Metas Freigabe");
ok(/imVersandfenster/.test(mbs), "Takt: Begrüßung nur 8–20 Uhr");
ok(/formularMitWhatsapp|optin_am/.test(mbs), "Takt: Begrüßung nur mit Ja zu WhatsApp");
ok(!/processIntake\(|leadEingang\(|fiaon-leads["']/.test(mbs), "Mara Business legt nie einen Privat-Lead an");

// ═══ A8 E-487 ══════════════════════════════════════════════════════════════
abschnitt("A8 E-487 (09.11.2026): Nummern mit Land, das Ja findet seine Anfrage, Ja + Termin, das Ja am Telefon");
{
  const MBS = await import("../server/lib/fiaon-mara-business");
  // Die Nummer aus dem Formular — mit dem Land, nie als +1 (Befund: Ja-Zeile „15…“ aus dem Buchungsformular).
  gleich(ER.formularNummer("15500000123"), "4915500000123", "„15…“ ohne 0 und ohne +49 → deutsche Handynummer (nie +1)");
  gleich(MBS.anfrageNummer("15500000123"), "4915500000123", "anfrageNummer: dieselbe Nummer");
  gleich(MBS.anfrageNummer("1550 0000123"), "4915500000123", "… auch mit Leerzeichen");
  gleich(MBS.anfrageNummer("+15500000123"), "4915500000123", "„+15…“ mit 11 Ziffern (Meta-Formular, ohne 0 getippt) → +49");
  gleich(MBS.anfrageNummer("0664 1234567", "Österreich"), "436641234567", "österreichische Handynummer mit 0 und Land „Österreich“");
  gleich(MBS.anfrageNummer("0664 1234567", "AT"), "436641234567", "… mit Land „AT“");
  gleich(MBS.anfrageNummer("0664 1234567"), null, "… ohne Land gilt Deutschland (0664 = Festnetz) → kein WhatsApp");
  gleich(MBS.anfrageNummer("079 123 45 67", "Schweiz"), "41791234567", "Schweizer Handynummer mit 0 und Land");
  gleich(MBS.anfrageNummer("+1 305 555 0100", "USA"), "13055550100", "eine echte US-Nummer (+1, Land USA) bleibt +1");
  // Nachbesserung (Gutachten): eine erfundene US-Nummer (NANP-Prüfbereich 555-01xx), nie die aus einem echten Vorfall.
  gleich(MBS.anfrageNummer("13055550123", null, { ausWhatsapp: true }), "13055550123", "Anfrage aus WhatsApp: die Nummer bleibt, wie WhatsApp sie lieferte");
  // Welche Nummer bekommt das Ja?
  gleich(ER.waJaNummer({ anfrage: "4915500000123", eingabe: "15500000123" }), "4915500000123", "derselbe Anschluss → die Nummer der Anfrage („deren Meta-Nummer nehmen“)");
  gleich(ER.waJaNummer({ anfrage: "4915500000123", eingabe: "4915500000456" }), "4915500000456", "ein anderer Anschluss → seine Eingabe (für sie gab er das Ja)");
  gleich(ER.waJaNummer({ anfrage: "4915500000123", eingabe: null }), "4915500000123", "Eingabe Festnetz/leer → die Handynummer der Anfrage");
  gleich(ER.waJaNummer({ anfrage: null, eingabe: null }), null, "keine Handynummer → kein Ja");
  ok(ER.nummerFalschGelesen("15500000123", "4915500000123") && !ER.nummerFalschGelesen("4915500000123", "4915500000123") && !ER.nummerFalschGelesen("4915500000456", "4915500000123") && !ER.nummerFalschGelesen("anfrage-12", "4915500000123"), "falsch gelesen = gleicher Anschluss, andere Landesvorwahl");
  gleich(ER.nummerKey9("+49 155 00000123"), "500000123", "die letzten neun Ziffern");
  // Das Ja findet seine Anfrage (rein): an welche Nummer, mit welchem Ja?
  const ja = (o: Partial<import("../server/lib/fiaon-mara-business").WaJaZeile>) => ({ nummer: "15500000123", anfrageId: null, optinAm: new Date("2026-11-05T15:14:00Z"), optinQuelle: "website", optinText: null, ...o });
  const z1 = MBS.waZielFuerAnfrage({ anfrageId: 9061, nummer: "4915500000123", ja: [ja({})], formular: false });
  ok(z1?.nummer === "4915500000123" && z1?.quelle === "website" && z1?.am?.toISOString() === "2026-11-05T15:14:00.000Z", "Ja an einer falsch gelesenen Zeile (gleicher Anschluss) → die Nummer der Anfrage, Zeit und Quelle des Jas bleiben");
  const z2 = MBS.waZielFuerAnfrage({ anfrageId: 9062, nummer: "4915500000124", ja: [ja({ nummer: "4915500000456", anfrageId: 9062 })], formular: false });
  gleich(z2?.nummer, "4915500000456", "Ja an DIESER Anfrage für einen anderen Anschluss → genau diese Nummer");
  gleich(MBS.waZielFuerAnfrage({ anfrageId: 9063, nummer: "4915500000125", ja: [], formular: true })?.quelle, "formular", "Formular-Fassung 2 (WhatsApp-Satz) → Ja an der Nummer der Anfrage");
  gleich(MBS.waZielFuerAnfrage({ anfrageId: 9064, nummer: "4915500000126", ja: [ja({ nummer: "4915500000999", anfrageId: 9099 })], formular: false }), null, "ein fremdes Ja (andere Anfrage, anderer Anschluss) → kein Ja");
  gleich(MBS.waZielFuerAnfrage({ anfrageId: 9065, nummer: "4915500000127", ja: [], formular: false }), null, "ohne Ja schreibt Mara nie zuerst");
  gleich(MBS.waZielFuerAnfrage({ anfrageId: 9066, nummer: null, ja: [ja({ nummer: "4915500000777", anfrageId: 9066 })], formular: true })?.nummer, "4915500000777", "Anfrage mit Festnetz, Ja für eine Handynummer → an diese");
  // Der Satz am Telefon.
  ok(/FIAON LTD/.test(ER.GLOBAL_WA_TELEFON_SATZ.de) && /WhatsApp/.test(ER.GLOBAL_WA_TELEFON_SATZ.de) && /STOPP/.test(ER.GLOBAL_WA_TELEFON_SATZ.de), "Satz am Telefon nennt FIAON LTD, WhatsApp und STOPP (Meta verlangt Firma + Kanal)");
  ok(/FIAON LTD/.test(ER.GLOBAL_WA_TELEFON_SATZ.en) && /WhatsApp/.test(ER.GLOBAL_WA_TELEFON_SATZ.en) && /STOP/.test(ER.GLOBAL_WA_TELEFON_SATZ.en), "… englisch ebenso");
  ok(!/\b(du|dich|dir|dein\w*)\b/i.test(ER.GLOBAL_WA_TELEFON_SATZ.de) && sendePruefung(ER.GLOBAL_WA_TELEFON_SATZ.de, { namen: [] }).length === 0, `Satz am Telefon: Sie-Form, Hauswand grün (${sendePruefung(ER.GLOBAL_WA_TELEFON_SATZ.de, { namen: [] }).join(" · ")})`);
  gleich((MBS.TELEFON_JA_ERGEBNISSE as readonly string[]).join(","), "erreicht_interesse,erreicht_termin", "das Ja am Telefon zählt nur nach „Interesse“ oder „Termin“ (nie bei „kein Interesse“, „nicht erreicht“ — und nicht bei „macht den Antrag“, dort schreibt Mara nicht)");
  ok(MBS.WA_KANDIDATEN >= 60, `Begrüßung: höheres Limit (${MBS.WA_KANDIDATEN}, vorher 30)`);

  // Quelltext-Wände: die Stellen aus dem Befund.
  const mbs8 = lies("server/lib/fiaon-mara-business.ts");
  const takt8 = mbs8.split("export async function waGlobalTakt(")[1]?.split("\nlet letzterPuls")[0] ?? "";
  ok(takt8.indexOf("jaVerknuepfen(lauf)") > 0 && takt8.indexOf("jaVerknuepfen(lauf)") < takt8.indexOf("VORLAGE.willkommen"), "Takt: zuerst die Ja-Zeilen verknüpfen (anfrage_id / letzte neun Ziffern), dann die Begrüßung");
  ok(/LEFT JOIN LATERAL \([\s\S]*?FROM fiaon_wa_global w[\s\S]*?\) g ON TRUE/.test(takt8) && /NOT COALESCE\(g\.begruesst, FALSE\)/.test(takt8) && /ORDER BY a\.created_at DESC LIMIT \$\{WA_KANDIDATEN\}/.test(takt8) && !/ORDER BY a\.created_at ASC LIMIT 30/.test(takt8), "Begrüßung: LEFT JOIN fiaon_wa_global (nur ohne willkommen_am), Ja im SQL, die neuesten zuerst, höheres Limit — niemand verhungert");
  ok(/AND \(g\.weg = 'whatsapp' OR g\.optin_am IS NOT NULL OR g\.willkommen_status = 'gesendet'/.test(takt8), "Schritte 2–5: auch mit Ja zu WhatsApp (optin_am), nicht nur mit Weg „whatsapp“");
  ok(/termin && !erinnerungErsetzt && \(z\.weg === "whatsapp" \|\| \(!!z\.optin_am && z\.weg !== "mail"\)\)/.test(takt8), "Erinnerung am Vortag: Weg WhatsApp ODER Ja zu WhatsApp (nicht bei „Per E-Mail“)");
  ok(/const bald = termin\.beginn\.getTime\(\) - Date\.now\(\) < 30 \* 3_600_000;/.test(takt8) && /erinnert_id = CASE WHEN \$\{erinnerungErsetzt\} THEN/.test(takt8), "kommt die Bestätigung unter 30 Stunden vor dem Gespräch, ersetzt sie die Erinnerung (nie zwei Nachrichten in Minuten)");
  // E-556: die Vorlage kommt aus der Weiche (gespraechsVorlage prüft die Freigabe: v1 bei Justin, v2 sonst) — vorher stand hier
  // `fenster && nutzbar(VORLAGE.termin)`; die Regel „nur 8–20 Uhr, erst nach Metas Freigabe, sonst wartet sie“ bleibt.
  ok(/const tv = offen \|\| !fenster \? null : gespraechsVorlage\("termin", /.test(takt8) && /\} else if \(fenster && tv\) \{/.test(takt8) && !/if \(ok \|\| !offen\)/.test(takt8), "Terminnachricht: Vorlage nur 8–20 Uhr und erst nach Metas Freigabe — außerhalb des Fensters wartet sie (gilt nicht mehr als erledigt)");
  ok(!/Number\(new Intl\.DateTimeFormat/.test(mbs8) && /berlinMinuten\(new Date\(\)\)/.test(takt8), "Berliner Stunde über berlinMinuten — nie Number(Intl.format())");
  ok(/imVersandfenster\(/.test(takt8) && /WILLKOMMEN_MAX_TAG/.test(takt8) && /waAuslassGrund\(/.test(takt8) && /hatStopp\(nummer, lauf\)/.test(mbs8.split("export async function waAuslassGrund(")[1] ?? "") && /vorlageNutzbar\(n, frei\)/.test(takt8) && /async function vorlageSenden[\s\S]{0,400}waSenden\(/.test(mbs8), "die Sperren bleiben: Fenster 8–20 Uhr, Tagesdeckel, STOPP (in waAuslassGrund), nur freigegebene Vorlagen, alles über waSenden (Bremse, Welten-Sperre)");
  ok(/nummer ~ '\^\(49\|43\|41\)'/.test(takt8), "Direktbucher ohne Anfrage: nur eine DACH-Handynummer (nie eine falsch gelesene)");
  const verkn = mbs8.split("async function jaVerknuepfen(")[1]?.split("\n}\n")[0] ?? "";
  ok(/NOT LIKE 'whatsapp%'/.test(verkn) && /RIGHT\(REGEXP_REPLACE\(COALESCE\(telefon, ''\), '\\\\D', '', 'g'\), 9\) = \$\{k9\}/.test(verkn) && /willkommen_am IS NULL AND weg IS NULL/.test(verkn), "Verknüpfen: nur Formular-/Telefon-Jas, über die letzten neun Ziffern; die falsche Zeile fällt nur ohne eigenen Verlauf weg");
  const tel8 = mbs8.split("export async function telefonOptinMerken(")[1]?.split("\n}\n")[0] ?? "";
  ok(/optinQuelle: `telefon:\$\{wer\}`/.test(tel8) && /GLOBAL_WA_TELEFON_SATZ/.test(tel8), "Ja am Telefon: Quelle „telefon:<Name>“ und der vorgelesene Satz");
  ok(/ALTER TABLE fiaon_wa_global ADD COLUMN IF NOT EXISTS optin_text TEXT/.test(mbs8) && /optin_text = CASE WHEN fiaon_wa_global\.optin_am IS NULL/.test(mbs8), "der Satz steht beim Ja (optin_text) — das erste Ja bleibt stehen");
  const route8 = lies("server/routes/fiaon-global-termin.ts");
  ok((route8.match(/waJaMerken\(b, kontakt, erg\.anfrageId\)/g) ?? []).length === 2 && /waJaMerken\(b, kontakt, v\.anfrageId\)/.test(route8) && !/websiteOptinMerken\(null/.test(route8), "Website-Ja: alle drei Stellen geben die Anfrage mit (Buchung, Rückruf über den Link, Anfrage)");
  ok(/anfrageId: lead\?\.anfrageId \?\? null,/.test(lies("server/lib/fiaon-global-termin.ts")), "die Buchung nennt ihre Anfrage (Link oder offene Anfrage)");
}

// ═══ A9 E-487 Nachbesserung (Gutachten) ═════════════════════════════════════
abschnitt("A9 E-487 Nachbesserung (Gutachten 09.11.2026): kein leeres Versprechen, EINE Auslass-Prüfung für Takt und Wächter, Schritte 2–5 ohne stilles Herausfallen");
{
  const MBS = await import("../server/lib/fiaon-mara-business");
  // 1. „Macht den Antrag“ zählt nicht (Stand „Antrag läuft“: Begrüßung, Takt und Wächter lassen ihn aus) — EINE Liste.
  ok(MBS.TELEFON_JA_ERGEBNISSE === ER.TELEFON_JA_ERGEBNISSE, "Server und Cockpit lesen dieselbe Liste (shared/fiaon-whatsapp-erlaubnis.ts)");
  ok(!(ER.TELEFON_JA_ERGEBNISSE as readonly string[]).includes("erreicht_antrag"), "„macht den Antrag“ ist kein WhatsApp-Ja (vorher: gespeichert, nie verschickt, das Cockpit versprach es)");
  const seite9 = lies("client/src/pages/agent/firmen.tsx");
  ok(/TELEFON_JA_ERGEBNISSE \} from "@shared\/fiaon-whatsapp-erlaubnis"/.test(seite9) && !/"erreicht_termin", "erreicht_antrag"\]/.test(seite9), "Cockpit: keine eigene Liste mehr (vorher mit „erreicht_antrag“)");
  ok(/wert === "erreicht_antrag" \? " Das WhatsApp-Ja ist nicht gemerkt/.test(seite9) && /nicht bei „macht den Antrag“/.test(seite9), "Cockpit sagt bei „macht den Antrag“ ehrlich: nicht gemerkt, die Info-Mail führt ihn (auch im Hinweis am Häkchen)");
  const route9 = lies("server/routes/fiaon-firmen.ts");
  const telJa9 = route9.split("async function telefonJaMerken(")[1]?.split("\n}\n")[0] ?? "";
  ok(/ein\.ergebnis === "erreicht_antrag"/.test(telJa9) && /String\(ein\.telefon \?\? ""\)\.trim\(\) \|\| \(ein\.firma\.telefon/.test(telJa9), "Server: eigener Satz bei „macht den Antrag“; eine übergebene Nummer geht vor der Firmennummer");
  const jt9 = route9.split('router.post("/agent/firmen/:id/justin-termin"')[1]?.split("\n});\n")[0] ?? "";
  ok(/telefon: kontakt\.telefon \}\)/.test(jt9), "„Termin bei Justin eintragen“: das Ja an der Nummer aus dem Dialog (mit ihr ist gebucht), nicht an der alten der Firma");
  ok(/bei „macht den Antrag“ schreibt Mara nicht/i.test(lies("client/src/pages/agent/rundgaenge.ts")), "Rundgang Firmenkunden nachgezogen");

  // 2. EINE Auslass-Prüfung (waAuslassGrund) — gegen eine erfundene Datenbank im Speicher (kein Netz, keine echte DB).
  const fakeLauf = (o: { stopp?: boolean; unzustellbar?: boolean; abbestellt?: boolean; werbegrenze?: boolean; verlauf?: boolean; privat?: boolean }): any => {
    const f: any = (s: TemplateStringsArray) => {
      const q = s.join("?");
      if (/richtung = 'rein' ORDER BY id DESC LIMIT 60/.test(q)) return Promise.resolve(o.stopp ? [{ text: "Hallo" }, { text: "STOPP", knopf: null }] : [{ text: "Hallo", knopf: null }]);
      if (/AS unzustellbar/.test(q)) return Promise.resolve([{ unzustellbar: !!o.unzustellbar, abbestellt: !!o.abbestellt, werbegrenze: !!o.werbegrenze, verlauf: !!o.verlauf }]);
      return Promise.resolve([]);
    };
    f.unsafe = () => Promise.resolve(o.privat ? [{ ja: 1 }] : []);
    return f;
  };
  const N9 = "4915500000951";
  gleich(await MBS.waAuslassGrund(N9, "begruessung", fakeLauf({})), null, "nichts spricht dagegen → null (die Begrüßung darf)");
  ok(/STOPP/.test(String(await MBS.waAuslassGrund(N9, "begruessung", fakeLauf({ stopp: true })))) && /STOPP/.test(String(await MBS.waAuslassGrund(N9, "folge", fakeLauf({ stopp: true })))), "STOPP (jemals, auch vor der Anfrage) → ausgelassen, für alles");
  ok(/kein WhatsApp/.test(String(await MBS.waAuslassGrund(N9, "folge", fakeLauf({ unzustellbar: true })))), "Meta 131026 („kein WhatsApp“, auch nachträglich vom Status-Webhook) → ausgelassen, auch für die Terminnachricht");
  gleich(await MBS.waAuslassGrund(N9, "folge", fakeLauf({ abbestellt: true, werbegrenze: true, verlauf: true })), null, "Terminnachricht: Werbung abbestellt, Werbegrenze, Verlauf, Privatkunde halten sie nicht an (ein Text im offenen Fenster darf hinaus)");
  ok(/Privatkunde/.test(String(await MBS.waAuslassGrund(N9, "folge", fakeLauf({ privat: true })))), "Terminnachricht: zahlender Privatkunde → ausgelassen, wie businessKontakt im Takt (21.12.: sonst meldet der Wächter ihn alle vier Stunden rot)");
  ok(/abbestellt/.test(String(await MBS.waAuslassGrund(N9, "begruessung", fakeLauf({ abbestellt: true })))), "Begrüßung: Werbung abbestellt (131050) → ausgelassen");
  ok(/Werbegrenze/.test(String(await MBS.waAuslassGrund(N9, "begruessung", fakeLauf({ werbegrenze: true })))), "Begrüßung: Metas Werbegrenze (131049, 7 Tage) → ausgelassen");
  ok(/Verlauf/.test(String(await MBS.waAuslassGrund(N9, "begruessung", fakeLauf({ verlauf: true })))), "Begrüßung: schon ein WhatsApp-Verlauf (30 Tage) → ausgelassen (wie vorher schonWa)");
  ok(/Privatkunde/.test(String(await MBS.waAuslassGrund(N9, "begruessung", fakeLauf({ privat: true })))), "Begrüßung: zahlender Privatkunde → ausgelassen (Mara Privat ist zuständig)");
  const kaputt: any = () => Promise.reject(new Error("Prüfstand: Datenbank absichtlich weg")); kaputt.unsafe = kaputt;
  gleich(await MBS.waAuslassGrund(N9, "begruessung", kaputt), null, "Lesefehler → null (wirft nie; waSenden prüft seine Sperren ohnehin) — die Fehlerzeile darüber ist gewollt");
  const mbs9 = lies("server/lib/fiaon-mara-business.ts");
  const ag9 = mbs9.split("export async function waAuslassGrund(")[1]?.split("\n}\n")[0] ?? "";
  ok(/NOT EXISTS \(SELECT 1 FROM fiaon_whatsapp wl/.test(ag9) && /wl\.richtung = 'rein' AND wl\.created_at > wu\.created_at/.test(ag9) && /GREATEST\(wl\.zugestellt_am, wl\.gelesen_am\) > wu\.created_at/.test(ag9), "131026 wie WA_GESPERRTE_NUMMERN_SQL (E-244): wieder frei, sobald er schreibt oder eine Nachricht zugestellt wurde");
  ok(/NOT \(COALESCE\(wv\.vorlage, ''\) LIKE 'fiaon_gl_%' AND COALESCE\(wv\.status, ''\) = 'fehler'\)/.test(ag9), "Verlauf ohne Maras eigene gescheiterte Business-Vorlage (ein Fehlschlag ist kein Gespräch — der Wächter zeigt ihn gelb)");
  const folge9 = ag9.indexOf('if (art === "folge") return (await zahlenderPrivatkunde(nummer, null, lauf))');
  ok(folge9 > ag9.indexOf("s?.unzustellbar") && folge9 < ag9.indexOf("s?.abbestellt"), "Reihenfolge: STOPP, 131026 und zahlender Privatkunde für alles, der Rest nur vor der Begrüßung (21.12.)");

  // 3. Der Takt fragt dieselbe Prüfung; die Bremse ist kein Versuch.
  const takt9 = mbs9.split("export async function waGlobalTakt(")[1]?.split("\nlet letzterPuls")[0] ?? "";
  ok(/await waAuslassGrund\(ziel\.nummer, "begruessung", lauf\)/.test(takt9) && /await waAuslassGrund\(nummer, "folge", lauf\)/.test(takt9) && !/const \[schonWa\]/.test(takt9), "Takt: Begrüßung und Schritte 2–5 fragen waAuslassGrund — dieselbe Prüfung wie der Wächter");
  ok(/if \(erg\.gebremst\) \{[\s\S]{0,600}willkommen_status = \$\{`wartet: /.test(takt9) && /WHERE nummer = \$\{ziel\.nummer\} AND willkommen_am IS NULL`;\s*continue;/.test(takt9), "Bremse (WhatsApp pausiert): „wartet“, nicht als begrüßt verbucht — der nächste Takt versucht es wieder (vorher „fehler“ für immer)");
  ok(/if \(!erg\.gebremst\) \{\s*erinnerungErsetzt = ok && bald;\s*await lauf`UPDATE fiaon_wa_global SET termin_gemeldet_id/.test(takt9), "Terminnachricht: hielt die Bremse an, zählt das nicht als der eine Versuch je Termin");
  ok(/gebremst: !!erg\?\.gebremst, code: /.test(mbs9), "vorlageSenden gibt Bremse und Metas Code weiter");
  // 4. Schritte 2–5: nur Zeilen mit anstehender Arbeit — ab 200 Leads mit Ja fiel vorher still heraus, wer später buchte.
  ok(/LEFT JOIN fiaon_anfragen an ON an\.id = g\.anfrage_id/.test(takt9)
    && /\(t\.status = 'gebucht' AND t\.beginn > NOW\(\)\) OR \(t\.status = 'verpasst' AND t\.beginn > NOW\(\) - INTERVAL '24 hours'\)/.test(takt9)
    && /BETWEEN NOW\(\) - INTERVAL '10 days' AND NOW\(\) - INTERVAL '2 days'/.test(takt9), "Schritte 2–5: nur Zeilen mit kommendem oder eben verpasstem Gespräch oder möglicher Nachfrage");
  ok(/an\.id IS NULL OR an\.art IS DISTINCT FROM 'global' OR COALESCE\(an\.status, ''\) = 'privat'/.test(takt9), "… Zeilen ohne gültige Anfrage prüft der Takt immer (businessKontakt sucht dann selbst)");
}

// ═══ A10 E-556 ═════════════════════════════════════════════════════════════
abschnitt("A10 E-556 (08.12.2026): die Gesprächsperson — feste Sätze, Auftrag, Wand, Länder, Vorlagen-Weiche, Quelltext");
{
  // Erfundene Gesprächsperson (Repo öffentlich). Im Betrieb kommt der Name aus „Gespräche führt“ (gespraechsLageLesen).
  const GP = { name: "Erika Beispiel" };
  const OHNE = { name: null };
  const L = "https://fiaon.com/g/Ab3dEf7hJk";
  const D = "Donnerstag, 12.11., 14:00 Uhr";
  const Z3 = [D, "Freitag, 13.11., 16:30 Uhr", "Montag, 16.11., 09:00 Uhr"];
  const alleWaende = (s: string, ctx: { gp?: any; land?: any } = {}) => [
    ...sendePruefung(s, { namen: [] }), ...MB.businessWand(s, { ersteAntwort: false, ...ctx }),
    ...wandPruefen(s).filter((w) => w.art === "verboten").map((w) => `verboten: ${w.treffer}`),
  ];

  // 1. Die Lage des Servers → gp; das Land aus der Nummer.
  gleich(MB.mbGp({ justin: true, name: null }), null, "Justin führt → gp null (alle Sätze wie vorher)");
  gleich(JSON.stringify(MB.mbGp({ justin: false, name: "Erika Beispiel" })), JSON.stringify(GP), "jemand aus dem Team mit Namen → { name }");
  gleich(JSON.stringify(MB.mbGp({ justin: false, name: null })), JSON.stringify(OHNE), "ohne brauchbaren Namen → { name: null } (neutrale „wir“-Sätze)");
  gleich(JSON.stringify(MB.mbGp({ justin: false, name: "erika@beispiel.example" })), JSON.stringify(OHNE), "ein Name, der nach Adresse aussieht, wird nie genannt");
  gleich(MB.mbGp(null), null, "keine Lage → Justin (wie gespraechsLageLesen bei einer Störung)");
  gleich(MB.mbLandAusNummer("4915500000123"), "DE", "+49 → Deutschland");
  gleich(MB.mbLandAusNummer("436641234567"), "AT", "+43 → Österreich");
  gleich(MB.mbLandAusNummer("+41 79 123 45 67"), "CH", "+41 → Schweiz");
  gleich(MB.mbLandAusNummer("13055550100"), null, "andere Vorwahl → unbekannt");
  gleich(MB.mbLandRegel(null), "AT", "unbekanntes Land → so vorsichtig wie Österreich");

  // 2. Feste Sätze mit gp: nennen sie, „Erstgespräch“, nie Justin, kein Pronomen geraten; ohne Namen „wir“.
  for (const en of [false, true]) {
    const mit = [MB.satzTelefon(Z3, L, en, GP), MB.satzTelefon([D], null, en, GP), MB.satzTelefon([], L, en, GP), MB.satzPasst(D, en, GP),
      MB.satzPasst(null, en, GP), MB.satzGebucht(D, en, GP), MB.satzErinnerung(D, en, GP)];
    for (const s of mit) {
      ok(s.includes("Erika Beispiel") && !/Schwarzott/.test(s), `mit gp: nennt die Gesprächsperson, nie Justin (${en ? "en" : "de"}): „${s.slice(0, 70)}…“`);
      ok(!/\b(?:Herrn?|Frau|Mr|Mrs|Ms)\.?\s+(?:Erika|Beispiel)\b/.test(s), `mit gp: nie „Herr/Frau“ geraten: „${s.slice(0, 50)}…“`);
      const f = alleWaende(s, { gp: GP, land: "DE" });
      ok(f.length === 0, `mit gp: alle Wände grün: „${s.slice(0, 50)}…“ (${f.join(" · ")})`);
    }
    const ohne = [MB.satzTelefon(Z3, L, en, OHNE), MB.satzTelefon([D], null, en, OHNE), MB.satzTelefon([], null, en, OHNE), MB.satzPasst(D, en, OHNE),
      MB.satzGebucht(D, en, OHNE), MB.satzErinnerung(D, en, OHNE)];
    for (const s of ohne) {
      ok(!/Schwarzott|Erika/.test(s), `ohne brauchbaren Namen: neutral, nie Justin (${en ? "en" : "de"}): „${s.slice(0, 70)}…“`);
      const f = alleWaende(s, { gp: OHNE, land: "DE" });
      ok(f.length === 0, `ohne Namen: alle Wände grün: „${s.slice(0, 50)}…“ (${f.join(" · ")})`);
    }
  }
  gleich(MB.satzGebucht(D, false, GP), `Ist eingetragen: Ihr Erstgespräch mit Erika Beispiel ${D}. Sie werden zur vereinbarten Zeit angerufen, vorbereiten müssen Sie nichts.`, "Buchung mit gp: Wortlaut wie im Bauplan");
  ok(/Für Ihr Erstgespräch hat Erika Beispiel zum Beispiel .+ oder Montag, 16\.11\., 09:00 Uhr frei\./.test(MB.satzTelefon(Z3, null, false, GP)), "Zeiten mit gp: „Für Ihr Erstgespräch hat … frei“ (statt „Herr Schwarzott hat … frei“)");
  ok(/Für Ihr Erstgespräch sind zum Beispiel/.test(MB.satzTelefon(Z3, null, false, OHNE)) && /Für Ihr Erstgespräch ist zum Beispiel/.test(MB.satzTelefon([D], null, false, OHNE)), "Zeiten ohne Namen: „sind“/„ist“ … frei");
  ok(/^Wunderbar, dann rufen wir Sie/.test(MB.satzPasst(D, false, OHNE)) && /^Sehr gern\. Wir melden uns bei Ihnen/.test(MB.satzTelefon([], null, false, OHNE)), "ohne Namen: „wir“");
  gleich(MB.wegText("telefon", GP), "Telefonat mit Erika Beispiel", "Weg Telefon mit gp (Verlaufszeile, Auftrag)");
  gleich(MB.wegText("telefon", OHNE), "Telefonat mit unserem Team", "Weg Telefon ohne Namen");
  gleich(MB.wegText("mail", GP), "per E-Mail mit Justin Schwarzott", "E-Mail bleibt bei Justin (er schreibt aus js@)");
  ok(/Herrn Schwarzott/.test(MB.satzUebergabe()) && /Herr Schwarzott schreibt Ihnen/.test(MB.satzWegMail(null)), "Übergabe und E-Mail-Weg bleiben bei Justin (unverändert)");
  // E-556 Runde 3 (K2-11): Die Übergabe bleibt bei Justin — führt jemand aus dem Team, steht sein voller Name („Herr Schwarzott“ allein
  // nur, wenn Justin selbst führt). Vorher mit gp: „… an Herrn Schwarzott weiter“ / „Herr Schwarzott schickt …“.
  gleich(MB.satzUebergabe(false, GP), "Danke, das gebe ich direkt an Justin Schwarzott weiter. Er meldet sich persönlich bei Ihnen.", "K2-11 Übergabe mit gp: „an Justin Schwarzott“");
  gleich(MB.satzUebergabe(true, GP), "Thank you, I have passed this on to Justin Schwarzott. He will get back to you personally.", "K2-11 Übergabe mit gp, englisch: „to Justin Schwarzott“");
  gleich(MB.satzAntwortHier(false, GP), "Danke, Justin Schwarzott schickt Ihnen seine Antwort hier.", "K2-11 „Ja, bitte“ mit gp: „Justin Schwarzott schickt …“");
  gleich(MB.satzAntwortHier(true, GP), "Thank you, Justin Schwarzott will send you his answer here.", "K2-11 „Ja, bitte“ mit gp, englisch");
  for (const en of [false, true]) for (const gp of [GP, OHNE]) for (const s of [MB.satzUebergabe(en, gp), MB.satzAntwortHier(en, gp)]) {
    ok(/Justin Schwarzott/.test(s) && !/Herrn? Schwarzott|Mr\.? Schwarzott|Erika/.test(s), `K2-11 mit gp ${JSON.stringify(gp)} (${en ? "en" : "de"}): voller Name, nie „Herr/Mr Schwarzott“, nie die Gesprächsperson (die Übergabe bleibt bei Justin): „${s}“`);
    const f = alleWaende(s, { gp, land: "DE" });
    ok(f.length === 0, `K2-11 mit gp ${JSON.stringify(gp)} (${en ? "en" : "de"}): alle Wände grün — die Übergabe an Justin bleibt frei (${f.join(" · ")})`);
  }
  gleich(MB.mbVorlagePerson(GP), "Erika Beispiel", "{{2}} der neuen Vorlagen: die Gesprächsperson");
  gleich(MB.mbVorlagePerson(OHNE), "unserem Team", "{{2}} ohne Namen: „unserem Team“ („Ihr Erstgespräch mit unserem Team“)");

  // 3. Der Auftrag an die KI.
  const ein = (gp: any, land: any) => MB.businessAuftrag({ anrede: "Herr Muster", firma: "Muster GmbH", antworten: [], weg: "telefon", termin: D,
    freieZeiten: Z3, link: L, ersteAntwort: false, englisch: false, erzaehlt: [], anweisung: null, gespraechsperson: gp, land });
  const NIE_JUSTIN = /Herr Schwarzott führt|Herrn Schwarzott führt|Gespräch mit Herrn Schwarzott|Freie Zeiten bei Herrn Schwarzott|Das Gespräch selbst führt Herr Schwarzott|Herr Schwarzott sich persönlich meldet/;
  const aGp = ein(GP, "DE");
  ok(aGp.includes("Das Erstgespräch führt Erika Beispiel aus unserem Team") && aGp.includes("Die E-Mails schreibt Justin Schwarzott"), "Auftrag mit gp: „Das Erstgespräch führt … aus unserem Team; die E-Mails schreibt Justin Schwarzott“");
  ok(!NIE_JUSTIN.test(aGp), `Auftrag mit gp: nie „Herr Schwarzott führt/hat frei/Gespräch mit Herrn Schwarzott“ (${(NIE_JUSTIN.exec(aGp) ?? [""])[0]})`);
  ok(aGp.includes("Sein Erstgespräch mit Erika Beispiel steht") && aGp.includes("Freie Zeiten für das Erstgespräch mit Erika Beispiel") && aGp.includes("Gewählter Weg: Telefonat mit Erika Beispiel")
    && aGp.includes("Das Erstgespräch mit Erika Beispiel aus unserem Team dauert rund dreißig Minuten"), "Auftrag mit gp: Termin, freie Zeiten, Weg und Erstgespräch mit der Gesprächsperson");
  ok(/AN JUSTIN SCHWARZOTT ÜBERGEBEN/.test(aGp) && /uebergabe = ein Satz für Justin Schwarzott/.test(aGp), "Auftrag mit gp: die Übergabe bleibt bei Justin");
  const aOhne = ein(OHNE, "DE");
  ok(/nenne keinen Namen/.test(aOhne) && !/Erika/.test(aOhne) && !NIE_JUSTIN.test(aOhne) && aOhne.includes("Das Erstgespräch mit unserem Team dauert"), "Auftrag ohne Namen: neutral, nie Justin als Gesprächsführer");
  const aJ = ein(null, "DE");
  ok(aJ.includes("Du sprichst von Herrn Schwarzott (er führt das Gespräch und schreibt die E-Mails), nie von „dem Team“.") && aJ.includes(`Sein Gespräch mit Herrn Schwarzott steht: ${D}.`)
    && aJ.includes("Freie Zeiten bei Herrn Schwarzott (deutsche Zeit)") && aJ.includes("Gewählter Weg: Telefonat mit Justin Schwarzott"), "Auftrag ohne gp (Justin führt): die Stellen zur Person wie vorher");
  ok(aJ.includes("Das Gespräch selbst führt Herr Schwarzott.") && !/Beratung selbst/.test(aJ), "Auftrag ohne gp: „Die Beratung selbst macht Herr Schwarzott“ → „Das Gespräch selbst führt Herr Schwarzott“");
  // Länder: Österreich und unbekannt ohne Finanzierung, Kapital, Konto, Karte, Betrag, „Unternehmensberatung“ (Wissen und Muster).
  // Wissen und Muster des Auftrags — ohne die Kundenfragen („Er: „Bekomme ich … einen Kredit?““), die Mara ja nicht sagt.
  const wissen = (a: string) => `${a.split("WAS DU WEISST")[1]?.split("\nGRENZEN")[0] ?? ""}\n${a.split("SO ANTWORTEST DU")[1]?.split("\nAN ")[0] ?? ""}`.replace(/Er: „[^“]*“/g, "");
  for (const land of ["AT", null] as const) for (const gp of [null, GP]) {
    const a = ein(gp, land), w = wissen(a);
    ok(w.length > 500 && !KREDIT_AT.test(w), `Auftrag ${land ?? "unbekannt"}: Wissen und Muster ohne Finanzierung, Kapital, Konto, Karte, Unternehmensberatung (${(KREDIT_AT.exec(w) ?? [""])[0]})`);
    ok(!/\d[\d.]*\s?€|US-Dollar|Mio\./.test(w), `Auftrag ${land ?? "unbekannt"}: kein Betrag`);
    ok(w.includes(weitererSatz("POSITIONIERUNG-AT")) && w.includes(weitererSatz("HONORAR-AT")) && w.includes(festerSatz("S17")) && !w.includes(weitererSatz("POSITIONIERUNG")), `Auftrag ${land ?? "unbekannt"}: POSITIONIERUNG-AT, HONORAR-AT, S17`);
    ok(!/Finanzmarkt|Unternehmensberatung/.test(a.split("WAS DU WEISST")[0]), `Auftrag ${land ?? "unbekannt"}: Kopf ohne Finanzmarkt-Pitch und ohne „Unternehmensberatung“`);
  }
  ok(/SEIN WOHNSITZLAND IST UNBEKANNT/.test(ein(null, null)) && /ER WOHNT IN ÖSTERREICH/.test(ein(null, "AT")), "Grenzen nennen das Land (unbekannt = wie Österreich)");
  const wCh = wissen(ein(null, "CH"));
  ok(!/Konto|Konten|Karte/i.test(wCh) && wCh.includes(weitererSatz("KONTO-CH")) && wCh.includes(festerSatz("S12")) && wCh.includes(festerSatz("S7")), "Auftrag Schweiz: ohne Konto und Karte, mit KONTO-CH, S12 und S7");
  const wDe = wissen(ein(null, "DE"));
  ok(wDe.includes(festerSatz("S2")) && wDe.includes(festerSatz("S12")) && wDe.includes(`${festerSatz("S7")} ${GZ.de.mittel[0]}`) && wDe.includes("Ihre persönliche Prüfung starten Sie auf fiaon.com im Honorarrechner.")
    && wDe.includes(weitererSatz("UEBERGANG-EINREICHUNG")) && wDe.includes(`Fast-Track auf Wunsch: ${SB.de.fastTrack}`) && wDe.includes(festerSatz("S10")), "Auftrag Deutschland: S2, S12, S7 mit Frist-Zeile, Honorarrechner, Einreichung über Partner, Fast-Track, S10");
  ok(!/Kein Abo, keine Abbuchung/.test(ein(null, "DE")) && ein(null, "DE").includes("Sie zahlen per Rechnung und Überweisung an die FIAON LTD."), "Zahlung: nur der erste Satz (kein „Kein Abo, keine Abbuchung“)");
  ok(!/fiaon\.com\/business\/start|\/start\b/.test(wDe), "Honorarrechner nur „auf fiaon.com“ — die Business-Wand sperrt „/start“ als Privat-Link");

  // 4. Fakten und Muster für jedes Land und jede Gesprächsperson durch Hauswand, Business-Wand und Wortwand (verboten + Zusage).
  let nFakt = 0;
  for (const land of ["DE", "CH", "AT", "ANDERES", null] as const) for (const gp of [null, GP, OHNE]) for (const f of MB.mbFakten(land, gp)) {
    nFakt++;
    const funde = [...alleWaende(f, { gp, land }), ...wandPruefen(f).filter((w) => w.art === "zusage").map((w) => `Zusage: ${w.treffer}`)];
    if (funde.length) ok(false, `Fakt ${land ?? "unbekannt"} ${JSON.stringify(gp)}: „${f.slice(0, 60)}…“ (${funde.join(" · ")})`);
  }
  ok(nFakt > 300, `Fakten geprüft: ${nFakt} (5 Länder × 3 Gesprächspersonen)`);
  gleich(JSON.stringify(MB.MB_FAKTEN), JSON.stringify(MB.mbFakten("DE", null)), "MB_FAKTEN = Fassung Deutschland, Justin führt");
  ok(!MB.mbFakten("DE", null).some((f) => /Schritt 4/.test(f)) && MB.mbFakten("DE", null).some((f) => /Die Schritte: Gründung · Unterlagen · Konten · Karten · Finanzierung · Umschuldung\./.test(f)), "Schritt 4 nur als Kurzwort (die Business-Wand sperrt „Kreditkarte“)");

  // 5. Die Wand ist strenger geworden — nie lockerer.
  const w0 = (t: string, ctx: { gp?: any; land?: any } = {}) => MB.businessWand(t, { ersteAntwort: false, ...ctx });
  for (const t of ["Das Erstgespräch ist kostenlos.", "Das ist völlig unverbindlich.", "Unser Team vor Ort übernimmt das.", "Mit Express geht es schneller.",
    "Sie bekommen bis zu 250.000 Dollar.", "Unser Partner-Steuerberater prüft das.", "Unsere Anwälte prüfen den Vertrag.", "Das Global VIP Paket passt.", "Der Kartenleiter-Weg beginnt hier.",
    "Recht und Steuern liegen bei Partnern mit eigener Zulassung.", "Das geht über Chase.", "Ihre Steuerersparnis ist hoch.", "Our team on the ground handles it.", "It is a fixed price."]) {
    ok(w0(t).length > 0, `strengere Wand: „${t}“ fliegt`);
  }
  ok(w0("Please express your wishes.").length === 0, "englisch „express“ (klein) bleibt frei");
  ok(w0("Ihr Steuerberater kann seine Fragen gern im Erstgespräch stellen.").length === 0, "„Ihr Steuerberater“ (der des Kunden) bleibt frei");
  ok(w0("Herr Schwarzott hat am Donnerstag um 10 Uhr frei.", { gp: GP }).length > 0 && w0("Herr Schwarzott hat am Donnerstag um 10 Uhr frei.").length === 0, "„Herr Schwarzott hat frei“: mit gp ein Fund, ohne gp (Justin führt) frei");
  ok(w0("Ihr Gespräch mit Herrn Schwarzott ist eingetragen.", { gp: OHNE }).length > 0 && w0("Mr Schwarzott will call you tomorrow.", { gp: GP }).length > 0 && w0("Justin Schwarzott führt das Erstgespräch.", { gp: GP }).length > 0, "mit gp: „Gespräch mit Herrn Schwarzott“, „Mr Schwarzott will call you“, „Justin Schwarzott führt“ fliegen");
  ok(w0(MB.satzUebergabe(), { gp: GP }).length === 0 && w0(MB.satzUebergabe(true), { gp: GP }).length === 0 && w0("Danke, Herr Schwarzott schickt Ihnen seine Antwort hier.", { gp: GP }).length === 0, "mit gp: die Übergabe an Justin bleibt frei");
  // E-556 Runde 2 (T9): Gegenproben — die Wand läuft nicht mehr über Satzzeichen (, ; : — –) zum Verb eines anderen Satzteils.
  // Vorher trafen diese erlaubten Sätze (zweiter KI-Versuch, danach eine unnötige Übergabe an Justin).
  for (const t of [
    `Ich bin Mara, ${MB.MB_ROLLE} — Erika Beispiel aus unserem Team führt Ihr Erstgespräch.`,
    "Gern gebe ich das an Justin Schwarzott weiter, Erika Beispiel hat am Donnerstag frei.",
    "Das gebe ich an Herrn Schwarzott weiter; Erika Beispiel ruft Sie wie vereinbart an.",
    "I am Mara, Justin Schwarzott's digital assistant — Erika Beispiel from our team leads your initial call.",
    "Thank you, I have passed this on to Mr Schwarzott, Erika Beispiel has time on Thursday.",
  ]) ok(w0(t, { gp: GP }).length === 0, `T9 Gegenprobe ohne Fehlalarm: „${t.slice(0, 70)}…“ (${w0(t, { gp: GP }).join(" · ")})`);
  // … und nie lockerer: ein Einschub direkt nach dem Namen (zwischen zwei Kommas oder Gedankenstrichen) trifft weiter.
  for (const t of [
    "Justin Schwarzott, unser Gründer, führt Ihr Erstgespräch.", "Herr Schwarzott – unser Gründer – ruft Sie morgen an.",
    "Justin Schwarzott, der Gründer von FIAON, hat am Donnerstag frei.", "Mr Schwarzott, our founder, will call you tomorrow.",
    "Herr Schwarzott hat am Donnerstag um 10:00 Uhr frei.", "Justin Schwarzott ruft Sie morgen an.",
  ]) ok(w0(t, { gp: GP }).length > 0 && w0(t).length === 0, `T9 trifft weiter (mit gp), ohne gp frei: „${t}“`);
  // E-556 Runde 3 (T2-3): Seit Runde 2 war die Wand an EINER Stelle lockerer als in Runde 1 — nach dem Namen ein Satzzeichen, dann
  // „er/he“ (derselbe Mensch, nur als Fürwort). Die acht Sätze aus der Gegenprüfung 2 treffen wieder (fünfte Alternative).
  for (const t of [
    "Justin Schwarzott: er ruft Sie morgen an.", "Justin Schwarzott; er führt das Gespräch.", "Herr Schwarzott, er ruft Sie morgen um 10 Uhr an.",
    "Das übernimmt Justin Schwarzott – er ruft Sie morgen um 10 Uhr an.", "Das übernimmt Justin Schwarzott — er führt Ihr Erstgespräch persönlich.",
    "Herr Schwarzott, er hat am Donnerstag um 10 Uhr frei.", "Justin Schwarzott, he will call you tomorrow.", "Mr Schwarzott – he has time on Thursday.",
  ]) ok(w0(t, { gp: GP }).some((f) => /führt nicht Justin/.test(f)) && w0(t).length === 0, `T2-3 trifft wieder (mit gp), ohne gp frei: „${t}“`);
  // … und die festen Übergabe-Sätze bleiben frei, auch mit dem vollen Namen aus K2-11 (kein Verb aus der Liste bzw. kein Satzzeichen
  // direkt nach dem Namen): „… an Herrn/Justin Schwarzott weiter, er meldet sich …“, „… to Mr/Justin Schwarzott; he will get in touch …“.
  {
    const { satzNichtFrei, satzWunschWeitergegeben } = await import("../shared/fiaon-mara-wa-termin");
    const frei: string[] = [MB.satzWegMail("max@muster.example"), MB.satzWegMail(null, true)];
    for (const en of [false, true]) for (const gp of [null, GP, OHNE]) {
      frei.push(MB.satzUebergabe(en, gp), MB.satzAntwortHier(en, gp), satzWunschWeitergegeben(D, en, gp), satzWunschWeitergegeben(null, en, gp));
      for (const wunsch of [null, D]) for (const link of [null, L]) frei.push(satzNichtFrei({ wunsch, alternativen: [], link, englisch: en, art: "uebergabe", gp }));
    }
    for (const t of frei) ok(!w0(t, { gp: GP }).some((f) => /führt nicht Justin/.test(f)), `T2-3 ohne Fehlalarm — die Übergabe an Justin bleibt frei: „${t.slice(0, 90)}…“`);
  }
  // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Technik-Fund 2 und Fund 9): die Wand ist wieder so streng wie in Runde 1 — und strenger.
  {
    // (a) Sechs Sätze, die Runde 1 anhielt und Runde 3 durchließ: zwischen Name und Satzzeichen steht noch ein Wort, oder nach dem
    //     Satzzeichen folgt „und/dann“ bzw. „who“.
    for (const t of [
      "Ich gebe das an Justin Schwarzott weiter, er ruft Sie morgen an.", "Ich gebe das an Justin Schwarzott weiter; er ruft Sie morgen an.",
      "Ich gebe das an Herrn Schwarzott weiter, dann ruft er Sie morgen an.", "Das übernimmt Justin Schwarzott, und er ruft Sie morgen an.",
      "I will pass this on to Justin Schwarzott, who will call you tomorrow.", "I will pass this on to Mr Schwarzott, and he will call you tomorrow.",
    ]) ok(w0(t, { gp: GP }).some((f) => /führt nicht Justin/.test(f)) && !w0(t).some((f) => /führt nicht Justin/.test(f)), `Runde 4 — nie lockerer als Runde 1 (mit gp Fund, ohne gp frei): „${t}“`);
    // (b) Das Verb VOR dem Namen (traf bisher keine Alternative).
    for (const t of ["Das Erstgespräch führt Justin Schwarzott.", "Dann ruft Herr Schwarzott Sie morgen an.", "Morgen ruft Sie Herr Schwarzott an.", "Tomorrow Mr Schwarzott calls you."])
      ok(w0(t, { gp: GP }).some((f) => /führt nicht Justin/.test(f)), `Runde 4 — Verb vor dem Namen trifft: „${t}“`);
    // (c) Kein Fehlalarm: Justin schreibt, die Gesprächsperson ruft an — und die Leitfaden-Sätze mit „aus dem Büro von Justin Schwarzott“.
    for (const t of [
      "Die E-Mails schreibt Justin Schwarzott – er meldet sich schriftlich, und Erika Beispiel ruft Sie zum Erstgespräch an.",
      "Ihr Erstgespräch führt Erika Beispiel aus dem Büro von Justin Schwarzott.",
      "Im Erstgespräch zeigt Ihnen Erika Beispiel aus dem Büro von Justin Schwarzott in dreißig Minuten den Weg zu Ihrer US-Gesellschaft.",
      "Ich gebe das an Justin Schwarzott weiter, Erika Beispiel hat am Donnerstag um 10 Uhr frei.",
      "Danach prüft unser Compliance-Team Ihren Auftrag gemeinsam mit unserer Geschäftsführung und antwortet Ihnen meist schon innerhalb weniger Stunden, sonst innerhalb von ein bis drei Werktagen.",
      "Senden Sie uns Ihre Anfrage; Justin Schwarzott stimmt den Termin mit Ihnen ab.",
    ]) ok(!w0(t, { gp: GP }).some((f) => /führt nicht Justin/.test(f)), `Runde 4 — ohne Fehlalarm: „${t.slice(0, 90)}…“`);
    // (d) Der E-Mail-Weg mit Gesprächsperson (Rest von K2-11): voller Name; ohne gp byte-gleich; die Wand lässt beide durch.
    gleich(MB.satzWegMail("max@muster.example", false, GP), "Sehr gern. Justin Schwarzott schreibt Ihnen persönlich per E-Mail an max@muster.example. Wenn zwischendurch eine kurze Frage aufkommt, bin ich hier für Sie da.", "Runde 4 — satzWegMail mit gp (deutsch): „Justin Schwarzott schreibt Ihnen …“");
    gleich(MB.satzWegMail(null, true, GP), "Of course. Justin Schwarzott will write to you personally. If a short question comes up in the meantime, I am here for you.", "Runde 4 — satzWegMail mit gp (englisch): „Justin Schwarzott will write to you …“");
    gleich(MB.satzWegMail(null, false, OHNE), "Sehr gern. Justin Schwarzott schreibt Ihnen persönlich per E-Mail. Wenn zwischendurch eine kurze Frage aufkommt, bin ich hier für Sie da.", "Runde 4 — satzWegMail mit gp ohne brauchbaren Namen: ebenfalls der volle Name");
    ok(MB.satzWegMail("max@muster.example", false, null) === MB.satzWegMail("max@muster.example") && MB.satzWegMail(null, true, null) === MB.satzWegMail(null, true) && /Herr Schwarzott schreibt Ihnen/.test(MB.satzWegMail(null)),
      "Runde 4 — satzWegMail ohne gp byte-gleich („Herr Schwarzott“, wenn Justin selbst führt)");
    for (const en of [false, true]) for (const mail of ["max@muster.example", null]) {
      const t = MB.satzWegMail(mail, en, GP);
      const funde = [...sendePruefung(t, { namen: [] }), ...MB.businessWand(t, { ersteAntwort: false, gp: GP, land: "DE", englisch: en })];
      ok(funde.length === 0, `Runde 4 — satzWegMail mit gp besteht Hauswand und Business-Wand (${en ? "en" : "de"}${mail ? ", mit Adresse" : ""}) ${funde.join(" · ")}`);
    }
    ok(/satzWegMail\(k\.email \|\| null, k\.englisch, terminGp\(termin, gp\)\)/.test(lies("server/lib/fiaon-mara-business.ts")), "Runde 4 — Server: der E-Mail-Weg nimmt die Person des Falls (terminGp)");
    // (e) Anderes Land: Konto und Karte hält die Wand an wie für die Schweiz; der Leitfaden-Satz darf.
    ok(w0("Wir bereiten auch Ihr US-Konto und Ihre Karte vor.", { land: "ANDERES" }).some((f) => /^Anderes Land: /.test(f)) && w0("Für Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.", { land: "ANDERES" }).length === 0
      && w0("Wir bereiten auch Ihr US-Konto vor.", { land: "DE" }).length === 0, "Runde 4 — anderes Land: „Konto“ und „Karte“ fliegen, der Leitfaden-Satz darf; Deutschland unverändert");
    // (f) Englisch: „Fast-Track“ wird angehalten, „priority handling“ darf; ohne das Feld (deutsch) bleibt „Fast-Track“ frei.
    ok(w0("Fast-Track is available on request.", { land: "DE", englisch: true } as any).some((f) => /priority handling/.test(f)) && w0("Priority handling is available on request.", { land: "DE", englisch: true } as any).length === 0
      && w0("Fast-Track gibt es auf Wunsch.", { land: "DE" }).length === 0, "Runde 4 — englische Antwort: „Fast-Track“ fliegt, „priority handling“ darf; deutsch unverändert");
  }
  // E-556 Runde 5 (09.12.2026, Gegenprüfung 4, Technik-Fund 2 und Kundensicht-Fund 6) — die Wand, gemessen mit den Sätzen der Prüfer.
  {
    const fuehrt = (t: string, ctx: any = { gp: GP }) => w0(t, ctx).some((f) => /führt nicht Justin/.test(f));
    // (a)–(e): fünfzehn Sätze, die nach Runde 4 noch durchrutschten — jetzt Fund (mit gp), ohne gp frei.
    for (const t of [
      "Ich gebe Ihre Frage an Justin Schwarzott heute noch vollständig und direkt weiter, er ruft Sie an.",
      "Ich leite das an Herrn Schwarzott mit allen Ihren Angaben aus dem Formular weiter, er ruft Sie an.",
      "Herr Schwarzott wird Sie morgen anrufen.", "Justin Schwarzott hat am Donnerstag um 10 Uhr Zeit.", "Herr Schwarzott hat morgen Zeit für Sie.",
      "Ich gebe das an Justin Schwarzott weiter. Er ruft Sie morgen an.", "Justin Schwarzott meldet sich morgen telefonisch bei Ihnen.",
      "Justin Schwarzott telefoniert morgen mit Ihnen.", "Mr Schwarzott is available on Thursday.", "Justin Schwarzott will phone you tomorrow.",
      "I have passed this on to Mr Schwarzott. He will call you tomorrow.", "Das Erstgespräch führt Herr Justin Schwarzott.",
      "Ihr Erstgespräch hält Justin Schwarzott.", "Das Gespräch führt unser Gründer Justin Schwarzott.", "Ihr Erstgespräch übernimmt Justin Schwarzott selbst.",
    ]) ok(fuehrt(t) && !fuehrt(t, {}), `Runde 5 — trifft jetzt (mit gp), ohne gp frei: „${t}“`);
    // Lücke zwischen Name und Satzzeichen: bis 40 Zeichen (fünfte Alternative) und 41–60 (Zusatz a) — wie Runde 1.
    const luecke = (n: number) => `Ich gebe das an Justin Schwarzott ${"x".repeat(Math.max(0, n - 7))} weiter, er ruft Sie morgen an.`;
    ok(fuehrt(luecke(30)) && fuehrt(luecke(39)) && fuehrt(luecke(45)) && fuehrt(luecke(58)), "Runde 5 — Lücke 30, 39, 45 und 58 Zeichen vor dem Komma: alle Fund (Mutationsprobe M11: vorher nie geprüft)");
    // Kein Fehlalarm: was Mara im Team-Modus sagen darf.
    for (const t of [
      "Die E-Mails schreibt Justin Schwarzott – er meldet sich schriftlich, und Erika Beispiel ruft Sie zum Erstgespräch an.",
      "Ihr Erstgespräch führt Erika Beispiel aus dem Büro von Justin Schwarzott.",
      "Im Erstgespräch zeigt Ihnen Erika Beispiel aus dem Büro von Justin Schwarzott in dreißig Minuten den Weg zu Ihrer US-Gesellschaft.",
      "Ich gebe das an Justin Schwarzott weiter, Erika Beispiel hat am Donnerstag um 10 Uhr frei.",
      "Ich gebe Ihre Frage an Justin Schwarzott weiter, er antwortet Ihnen per E-Mail.",
      "Danke, das gebe ich direkt an Justin Schwarzott weiter. Er meldet sich persönlich bei Ihnen.",
      "Thank you, I have passed this on to Justin Schwarzott. He will get back to you personally.",
      "Justin Schwarzott, our founder, will reply to you here.", "Justin Schwarzott ist unser Gründer, er schreibt Ihnen die E-Mails.",
      "Erika Beispiel ruft Sie an, Justin Schwarzott schreibt Ihnen.", "Wenn Investoren einsteigen sollen, bespricht Justin Schwarzott den passenden Weg persönlich mit Ihnen.",
      "Ich bin Mara, die digitale Assistentin von Justin Schwarzott – Erika Beispiel aus unserem Team führt Ihr Erstgespräch.",
      "Justin Schwarzott hat sich Ihre Unterlagen angesehen und schreibt Ihnen.",
    ]) ok(!fuehrt(t), `Runde 5 — ohne Fehlalarm: „${t.slice(0, 90)}…“`);
    // … auch nicht über Maras eigenes Wissen und ihre Musterdialoge (alle Länder, beide Sprachen).
    const eigen: string[] = [];
    for (const land of ["DE", "AT", "CH", "ANDERES", null] as const) for (const sp of ["de", "en"] as const) {
      for (const z of MB.mbFakten(land, GP, sp)) eigen.push(...String(z).split(/(?<=[.!?])\s+/));
      for (const m of MB.mbMuster(land, sp)) eigen.push(...String(m.mara).split(/(?<=[.!?])\s+/));
    }
    const fehl = eigen.filter((t) => fuehrt(t));
    ok(eigen.length > 300 && fehl.length === 0, `Runde 5 — Maras eigenes Wissen und ihre Muster (${eigen.length} Sätze) lösen die Wand nie aus`, fehl.slice(0, 2).join(" | "));
    const t0 = performance.now();
    for (let i = 0; i < 20; i++) w0(("Justin Schwarzott " + "hat ".repeat(20) + "x, er ").repeat(60).slice(0, 5000), { gp: GP });
    ok((performance.now() - t0) / 20 < 20, `Runde 5 — die Wand bleibt schnell (${((performance.now() - t0) / 20).toFixed(2)} ms je 5.000 Zeichen)`);

    // Anderes Land: nur echte Konto- und Kartenwörter (englisch) — „take into account“, „business card“ sind frei; die Schweiz bleibt streng.
    const konto = (t: string, land: any) => w0(t, { land }).some((f) => /^(Anderes Land|Schweiz): /.test(f));
    ok(!konto("We will take your plans into account in the first call.", "ANDERES") && !konto("Please send us your business card.", "ANDERES")
      && konto("We will help you open a US bank account.", "ANDERES") && konto("Your company credit card follows later.", "ANDERES")
      && konto("Ihr Firmenkonto bereiten wir vor.", "ANDERES") && konto("Die Karte kommt später.", "ANDERES"),
      "Runde 5 — anderes Land: „account“/„card“ nur als Konto- und Kartenwort ein Fund; deutsche Wörter wie bei der Schweiz");
    ok(konto("Please send us your business card.", "CH") && konto("We will take your plans into account.", "CH"), "Runde 5 — Schweiz unverändert streng (CH_WORT, nie lockerer)");
    // Englisch: die Meldung zum alten Wort empfiehlt „priority handling“; Maras eigenes englisches Wissen löst die Englisch-Regel nie aus.
    const altEn = w0("This is our package.", { land: "DE", englisch: true } as any).find((f) => /gibt es seit dem einen Produkt nicht mehr/.test(f)) ?? "";
    const altDe = w0("Das ist unser Paket.", { land: "DE" }).find((f) => /gibt es seit dem einen Produkt nicht mehr/.test(f)) ?? "";
    ok(/priority handling/.test(altEn) && !/Fast-Track/.test(altEn) && /Fast-Track/.test(altDe), "Runde 5 — die Meldung zum alten Wort: englisch „priority handling“, deutsch „Fast-Track“");
    const enEigen: string[] = [];
    for (const land of ["DE", "AT", "CH", "ANDERES", null] as const) {
      for (const z of MB.mbFakten(land, GP, "en")) enEigen.push(String(z));
      for (const m of MB.mbMuster(land, "en")) enEigen.push(String(m.mara));
    }
    ok(!enEigen.some((t) => w0(t, { englisch: true } as any).some((f) => /^Englisch: /.test(f))), "Runde 5 — Maras englisches Wissen und ihre englischen Muster lösen die Englisch-Regel nie aus");
  }
  ok(w0("Wir bereiten Ihre Kontoanträge vor.", { land: "AT" }).length > 0 && w0("Das Honorar beträgt 2.799 €.", { land: "AT" }).length > 0 && w0("Wir begleiten Sie auf dem Weg zur Finanzierung.", { land: null }).length > 0, "Österreich/unbekannt: Konto, Betrag, Finanzierung fliegen");
  ok(w0("Wir gründen Ihre US-Gesellschaft. Ihr weiteres Vorhaben besprechen wir persönlich.", { land: "AT" }).length === 0, "Österreich: POSITIONIERUNG-AT-Satz darf");
  ok(w0("Wir bereiten Ihre Kontoanträge vor.", { land: "DE" }).length === 0 && w0("Wir bereiten Ihre Kontoanträge vor.").length === 0, "Deutschland (und ohne Land, alte Aufrufer): Konto darf");
  ok(w0("Ein US-Konto ist möglich.", { land: "CH" }).length > 0 && w0(weitererSatz("KONTO-CH"), { land: "CH" }).length === 0, "Schweiz: Konto fliegt, der Schweiz-Satz darf");

  // 6. Die Vorlagen-Weiche (rein).
  const MBS = await import("../server/lib/fiaon-mara-business");
  const alle = () => true, nur = (...n: string[]) => (x: string) => n.includes(x);
  const weiche = (art: "termin" | "erinnerung", gp: any, nutzbar: (n: string) => boolean) => JSON.stringify(MBS.gespraechsVorlage(art, { gp, anrede: "Herr Muster", zeit: D, nutzbar }));
  gleich(weiche("termin", null, alle), JSON.stringify({ vorlage: "fiaon_gl_termin", werte: ["Herr Muster", D] }), "Weiche: führt Justin → fiaon_gl_termin wie bisher");
  gleich(weiche("termin", GP, alle), JSON.stringify({ vorlage: "fiaon_gl_termin_v2", werte: ["Herr Muster", "Erika Beispiel", D] }), "Weiche: führt jemand anderes → fiaon_gl_termin_v2 mit der Person als {{2}}");
  gleich(weiche("termin", GP, nur("fiaon_gl_termin", "fiaon_gl_erinnerung")), "null", "Weiche: v2 noch nicht freigegeben → KEINE Vorlage (nie die alte mit Justins Namen)");
  gleich(weiche("erinnerung", OHNE, alle), JSON.stringify({ vorlage: "fiaon_gl_erinnerung_v2", werte: ["Herr Muster", "unserem Team", D] }), "Weiche: ohne brauchbaren Namen → v2 mit „unserem Team“");
  gleich(weiche("erinnerung", null, nur("fiaon_gl_erinnerung_v2")), "null", "Weiche: führt Justin und v1 ist nicht frei → keine (v2 ist nie für Justin)");
  gleich(weiche("erinnerung", null, nur("fiaon_gl_erinnerung")), JSON.stringify({ vorlage: "fiaon_gl_erinnerung", werte: ["Herr Muster", D] }), "Weiche: Erinnerung bei Justin wie bisher");

  // 7. Quelltext: der Server liest gespraechsLageLesen() EINMAL je Bearbeitung und reicht gp durch.
  const q = lies("server/lib/fiaon-mara-business.ts");
  ok(/const \{ gespraechsLageLesen \} = await import\("\.\/fiaon-global-lead-post"\);\s*return mbGp\(await gespraechsLageLesen\(\)\);/.test(q), "Server liest gespraechsLageLesen() — dieselbe Quelle wie Kalender, Terminlink und Willkommens-Mail");
  const antw = q.split("export async function maraBusinessAntwortet(")[1]?.split("\n// ═══")[0] ?? "";
  // E-556 Runde 3 (K2-14): das Land zuerst aus SEINER Anfrage (k.land), dann aus der WhatsApp-Nummer — vorher `const land = mbLandAusNummer(nummer);`.
  // E-556 Runde 4 (Gegenprüfung 3, Fund 2 — FMA/E-488): Österreich gewinnt immer — vorher `const land = k.land ?? mbLandAusNummer(nummer);`
  // (ein „DE“ in der Anfrage hob die Österreich-Wand für eine +43-Nummer auf).
  // Runde 5 (Gegenprüfung 4, Technik-Fund 3): die Regel als reine Funktion maraLand — ihr VERHALTEN steht unten in Abschnitt K2-14.
  ok((antw.match(/await mbGespraechspersonLesen\(\)/g) ?? []).length === 1 && /const land = maraLand\(k\.land, nummer\);/.test(antw)
    && !/const land = mbLandAusNummer\(nummer\);/.test(antw) && !/const land = k\.land \?\? mbLandAusNummer\(nummer\);/.test(antw),
    "Antwort: gp EINMAL je Bearbeitung, Land über maraLand (Anfrage → WhatsApp-Vorwahl, Österreich gewinnt immer)");
  // E-556 Runde 3 (T2-4/K2-13): Auftrag und Wand bekommen die Person des Falls — steht ein Termin, dessen Gastgeber (terminGp);
  // vorher `gespraechsperson: gp, land` und `businessWand(text, { ersteAntwort, gp, land })` mit der heutigen Einstellung.
  ok((antw.match(/satzTelefon\([^;]*, gp\)/g) ?? []).length === 2 && (antw.match(/satzPasst\([^;]*, gp\)/g) ?? []).length === 3 && /satzGebucht\(b\.text, k\.englisch, gp\)/.test(antw)
    && /const gpFall = terminGp\(termin, gp\);/.test(antw) && /gespraechsperson: gpFall, land/.test(antw) && /businessWand\(text, \{ ersteAntwort, gp: gpFall, land, englisch: k\.englisch \}\)/.test(antw)
    && !/gespraechsperson: gp, land/.test(antw) && !/businessWand\(text, \{ ersteAntwort, gp, land \}\)/.test(antw)
    && antw.indexOf("const termin = await kommendesGespraech(k, sqlPool).catch(() => null);\n  const zeiten") < antw.indexOf("const gpFall = terminGp(termin, gp);")
    && antw.indexOf("const gpFall = terminGp(termin, gp);") < antw.indexOf("const auftrag = pruefung ? pruefAuftrag({")
    && /wegSetzen\(nummer, knopf\.weg, "knopf", sqlPool, gp\)/.test(antw) && /wegSetzen\(nummer, obj\.weg, "chat", sqlPool, gp\)/.test(antw), "Antwort: gp an alle festen Sätze und den Weg; Auftrag und Wand mit der Person des Falls (terminGp, T2-4)");
  // E-556 Runde 3 (K2-11): die Übergabe-Sätze mit der Person des Falls — kein getippter Satz mit „Herr Schwarzott“ mehr im Server.
  ok(/satzAntwortHier\(k\.englisch, terminGp\(termin, gp\)\)/.test(antw) && /satzUebergabe\(k\.englisch, gpFall\)/.test(antw) && /text = satzUebergabe\(k\.englisch, gp\);/.test(antw)
    && (antw.match(/satzWunschWeitergegeben\(zeitText\(e\.slot\.tag, e\.slot\.zeit\), k\.englisch, gp\)/g) ?? []).length === 2 && !/satzWunschWeitergegeben\([^;]*k\.englisch\);/.test(antw)
    && !/satzUebergabe\(k\.englisch\)/.test(antw) && !/schickt Ihnen seine Antwort hier\."/.test(antw) && !/will send you his answer here\."/.test(antw),
    "Antwort (K2-11): satzAntwortHier, satzUebergabe und satzWunschWeitergegeben bekommen die Person — kein Übergabe-Satz ohne sie");
  ok(!/satzTelefon\([^;]*k\.englisch\)/.test(antw) && !/satzPasst\([^;]*k\.englisch\)/.test(antw) && !/satzGebucht\([^;]*k\.englisch\)/.test(antw), "Antwort: kein fester Satz zur Person ohne gp");
  const takt = q.split("export async function waGlobalTakt(")[1]?.split("\nlet letzterPuls")[0] ?? "";
  ok((takt.match(/await mbGespraechspersonLesen\(\)/g) ?? []).length === 1, "Takt: gp EINMAL je Lauf");
  ok(/gespraechsVorlage\("termin", \{ gp,/.test(takt) && /gespraechsVorlage\("erinnerung", \{ gp,/.test(takt) && /satzGebucht\(termin\.text, k\.englisch, gp\)/.test(takt) && /satzErinnerung\(termin\.text, k\.englisch, gp\)/.test(takt), "Takt: Terminnachricht und Erinnerung über die Weiche, freie Sätze mit gp");
  // Nur der Code zählt (der Kommentar nennt den alten Satz als Vorher → nachher).
  const taktCode = takt.split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
  ok(!/Gespräch mit Herrn Schwarzott ist morgen|Mr Schwarzott is tomorrow/.test(taktCode) && !/vorlageSenden\(nummer, VORLAGE\.(?:termin|erinnerung),/.test(taktCode), "Takt: kein getippter Satz mit Justin, keine alte Vorlage an der Weiche vorbei");
  ok(/wegText\(weg, gpZeile\)/.test(q) && !/WEG_TEXT\[weg\]/.test(q), "Verlaufszeile: wegText mit der Gesprächsperson (vorher immer „Telefonat mit Justin Schwarzott“)");
  ok(/VORLAGE_V2\.termin, VORLAGE_V2\.erinnerung\]/.test(q), "Steuerpult zeigt den Stand der neuen Vorlagen bei Meta");
  const tr = q.split("export async function mbTrockenlauf(")[1] ?? "";
  ok(/await mbGespraechspersonLesen\(\)/.test(tr) && /gespraechsperson: gp, land/.test(tr) && /businessWand\(antwort, \{ ersteAntwort: true, gp, land, englisch \}\)/.test(tr)
    && /const englisch = \/\^\\s\*\(hello\|hi\|dear\|good\)\\b\/i\.test\(frage\);/.test(tr) && /ersteAntwort: true, englisch, erzaehlt: \[\]/.test(tr),
    "„Mara testen“: mit Gesprächsperson, Land und (Runde 5) der Sprache wie im Betrieb — Auftrag UND Wand");
}

// ═══ A11 E-556 Runde 2 (N4a) ════════════════════════════════════════════════
abschnitt("A11 E-556 Runde 2 (N4a): englische Fassungen der festen Sätze (K10), Weg zum Angebot und Sonderwege (K17), kein Regex-Literal mit u/s/y");
{
  const { beleg, FESTE_SAETZE: FS } = await import("../shared/fiaon-global-saetze");
  const GP = { name: "Erika Beispiel" }, OHNE = { name: null };
  const LAENDER = ["DE", "CH", "AT", "ANDERES", null] as const;
  const PERSONEN = [null, GP, OHNE] as const;
  const AT_EN = /\b(?:financ\w*|disburs\w*|capital|accounts?|cards?|loans?|credit\w*|consultanc\w*)\b/i;
  const BETRAG = /\d[\d.,]*\s?(?:€|EUR\b|US-?\$|Dollar)|[€$]\s?\d/;
  const fakten = (land: any, gp: any, sprache?: "de" | "en") => MB.mbFakten(land, gp, sprache).join("\n");
  const name = (land: any) => land ?? "unbekannt";

  // 1. Deutsch bleibt, wie es war: ohne Sprache gilt „de“ (Auftrag, Wissen, Grenzen, Muster).
  for (const land of LAENDER) {
    ok(JSON.stringify(MB.mbMuster(land)) === JSON.stringify(MB.mbMuster(land, "de")) && JSON.stringify(MB.mbGrenzen(land)) === JSON.stringify(MB.mbGrenzen(land, "de"))
      && PERSONEN.every((gp) => JSON.stringify(MB.mbFakten(land, gp)) === JSON.stringify(MB.mbFakten(land, gp, "de"))), `${name(land)}: ohne Sprache = deutsche Fassung`);
  }

  // 2. K10: Englische Leads bekommen die festen Sätze in ihrer geprüften englischen Fassung — nie die deutsche.
  const de = fakten("DE", null, "en");
  for (const [was, soll] of [
    ["POSITIONIERUNG", weitererSatz("POSITIONIERUNG", "en")], ["Rolle", beleg("rolle", "en")], ["Produktname", weitererSatz("PRODUKTNAME", "en")],
    ["S12", festerSatz("S12", "en")], ["S7 mit Frist-Zeile", `${festerSatz("S7", "en")} ${GZ.en.mittel[0]}`], ["S2", festerSatz("S2", "en")],
    ["S1, S9, S5-C", `${festerSatz("S1", "en")} ${festerSatz("S9", "en")} ${FS["S5-C"].en}`], ["S10", festerSatz("S10", "en")],
    ["Einreichung über Partner", weitererSatz("UEBERGANG-EINREICHUNG", "en")], ["Vorrang (priority handling, Runde 5)", `Priority handling auf Wunsch: ${SB.en.fastTrack}`],
    ["MIAMI", weitererSatz("MIAMI", "en")], ["Unterlagen zuerst", weitererSatz("UNTERLAGEN-ZUERST", "en")], ["Leitsatz", weitererSatz("LEITSATZ", "en")],
    ["kein Zugriff", beleg("keinZugriff", "en")], ["für wen nicht", beleg("fuerWenNicht", "en")],
    ["Zahlung, nur der erste Satz", "Zahlung: You pay by invoice and bank transfer to FIAON LTD."],
  ] as const) ok(de.includes(soll), `Wissen englisch (DE): ${was} in der englischen Fassung`);
  ok(![festerSatz("S12"), festerSatz("S7"), festerSatz("S2"), festerSatz("S10"), weitererSatz("POSITIONIERUNG"), GZ.de.mittel[0], weitererSatz("LEITSATZ"), weitererSatz("UEBERGANG-EINREICHUNG")].some((x) => de.includes(x)), "Wissen englisch (DE): keine deutsche Fassung eines festen Satzes");
  ok(!/No subscription|direct debit|Kein Abo/i.test(de) && !/\/start\b/.test(de), "Wissen englisch: Zahlung ohne „No subscription, no direct debit.“, Honorarrechner ohne Pfad");
  ok(de.includes("dauert rund dreißig Minuten, am Telefon, kostenfrei.") && !/auf Deutsch/.test(de) && fakten("DE", null).includes("am Telefon, auf Deutsch, kostenfrei."), "Erstgespräch: für englische Leads ohne „auf Deutsch“ (deutsch wie vorher)");
  for (const gp of PERSONEN) {
    const ch = fakten("CH", gp, "en");
    ok(ch.includes(weitererSatz("KONTO-CH", "en")) && ch.includes(festerSatz("S12", "en")) && ch.includes(festerSatz("S7", "en")) && !/Konto|Konten|Karte|\baccounts?\b|\bcards?\b/i.test(ch),
      `Wissen englisch Schweiz ${JSON.stringify(gp)}: KONTO-CH, S12, S7 englisch — ohne Konto und Karte (${(/Konto|Konten|Karte|\baccounts?\b|\bcards?\b/i.exec(ch) ?? [""])[0]})`);
  }
  for (const land of ["AT", null] as const) for (const gp of PERSONEN) {
    const f = fakten(land, gp, "en"), alles = `${f}\n${MB.mbMuster(land, "en").map((x) => x.mara).join("\n")}`;
    const fund = AT_EN.exec(alles) ?? KREDIT_AT.exec(alles) ?? BETRAG.exec(alles);
    ok(!fund, `Wissen und Muster englisch ${name(land)} ${JSON.stringify(gp)}: ohne Finanzierung, Kapital, Konto, Karte, Betrag (${(fund ?? [""])[0]})`);
    ok(f.includes(weitererSatz("POSITIONIERUNG-AT", "en")) && f.includes(weitererSatz("HONORAR-AT", "en")) && f.includes(festerSatz("S17", "en")) && !f.includes(weitererSatz("POSITIONIERUNG", "en")),
      `Wissen englisch ${name(land)}: POSITIONIERUNG-AT, HONORAR-AT und S17 englisch`);
  }
  // E-556 Runde 3 (K2-5): anderes Land ohne „Konto und Karte: S2“ (vorher: S12 und S2) — das Honorar S12 bleibt.
  ok(fakten("ANDERES", null, "en").includes(festerSatz("S12", "en")) && !fakten("ANDERES", null, "en").includes(festerSatz("S2", "en")), "Wissen englisch anderes Land: S12 englisch, kein S2 (K2-5)");
  const mEn = (land: any) => MB.mbMuster(land, "en");
  ok(mEn("DE")[0].mara.startsWith(festerSatz("S12", "en")) && mEn("AT")[0].mara.startsWith(weitererSatz("HONORAR-AT", "en")) && mEn(null)[0].mara.startsWith(weitererSatz("HONORAR-AT", "en")), "Muster englisch: Kosten mit S12 bzw. HONORAR-AT englisch");
  ok(mEn("DE")[3].mara.startsWith(festerSatz("S10", "en")) && mEn("DE")[4].mara.startsWith(weitererSatz("LEITSATZ", "en")) && mEn("DE")[4].mara.includes(`${festerSatz("S7", "en")} ${GZ.en.mittel[0]}`)
    && !mEn("AT")[4].mara.includes(festerSatz("S7", "en")), "Muster englisch: Steuern S10, seriös mit Leitsatz und S7 samt Frist-Zeile (Österreich ohne)");
  ok(!/Konto|Konten|Karte|\baccounts?\b|\bcards?\b/i.test(mEn("CH").map((x) => x.mara).join(" ")), "Muster englisch Schweiz: ohne Konto und Karte");
  ok(mEn("DE").map((x) => x.kunde).join(" | ") === MB.mbMuster("DE").map((x) => x.kunde).join(" | "), "Muster englisch: dieselben fünf Fragen (Kosten, Kredit, USA-Reise, Steuern, seriös)");
  const gAt = MB.mbGrenzen("AT", "en").join("\n"), gCh = MB.mbGrenzen("CH", "en").join("\n"), gDe = MB.mbGrenzen("DE", "en").join("\n");
  ok(gAt.includes(`„${festerSatz("S17", "en")}“`) && gCh.includes(`„${weitererSatz("KONTO-CH", "en")}“`) && gDe.includes(`„${festerSatz("S10", "en")}“`)
    && gDe.includes(`„${weitererSatz("UEBERGANG-EINREICHUNG", "en")}“`) && gDe.includes("„All fees are stated in full; nothing is added.“"), "Grenzen englisch: die zitierten festen Sätze in der englischen Fassung");
  ok(MB.mbGrenzen("DE").join("\n").includes("„Alle Beträge sind Endpreise.“") && MB.mbGrenzen("AT").join("\n").includes(`„${festerSatz("S17")}“`), "Grenzen deutsch: zitierte Sätze wie vorher");
  const auftragFuer = (englisch: boolean, land: any, gp: any) => MB.businessAuftrag({ anrede: "Herr Muster", firma: "Muster GmbH", antworten: [], weg: null, termin: null,
    freieZeiten: [], link: null, ersteAntwort: true, englisch, erzaehlt: [], anweisung: null, gespraechsperson: gp, land });
  const aEn = auftragFuer(true, "DE", GP), aDe = auftragFuer(false, "DE", GP);
  ok(aEn.includes("On engagement you pay") && !aEn.includes("Mit Vertragsschluss zahlen Sie") && aEn.includes("britischem Englisch")
    && aEn.includes("stehen hier schon in ihrer englischen Fassung — wörtlich") && aEn.includes("die englischen festen Sätze darin wörtlich"), "Auftrag englisch: S12 englisch (Beleg K10: „On engagement you pay“) und der Hinweis zu den nur deutschen Leitfaden-Sätzen");
  ok(aDe.includes("Mit Vertragsschluss zahlen Sie") && !/englischen Fassung|englischen festen Sätze/.test(aDe), "Auftrag deutsch: deutsche Sätze, kein Englisch-Hinweis");
  ok(!/Konto|Konten|Karte|\baccounts?\b|\bcards?\b/i.test(auftragFuer(true, "CH", null).split("WAS DU WEISST")[1]?.split("\nGRENZEN")[0] ?? "x"), "Auftrag englisch Schweiz: Wissen ohne Konto und Karte");
  // Alle englischen Fakten und Muster durch Hauswand, Business-Wand (mit Land und Gesprächsperson) und Wortwand.
  let nEn = 0;
  for (const land of LAENDER) for (const gp of PERSONEN) {
    for (const f of MB.mbFakten(land, gp, "en")) {
      nEn++;
      const funde = [...sendePruefung(f, { namen: [] }), ...MB.businessWand(f, { ersteAntwort: false, gp, land }),
        ...wandPruefen(f).filter((w) => w.art === "verboten" || w.art === "zusage").map((w) => `${w.art}: ${w.treffer}`)];
      if (funde.length) ok(false, `Fakt englisch ${name(land)} ${JSON.stringify(gp)}: „${f.slice(0, 60)}…“ (${funde.join(" · ")})`);
    }
    if (gp !== null) continue;
    for (const m of MB.mbMuster(land, "en")) {
      nEn++;
      const funde = [...sendePruefung(m.mara, { namen: [] }), ...MB.businessWand(m.mara, { ersteAntwort: false, land }),
        ...wandPruefen(m.mara).filter((w) => w.art !== "floskel").map((w) => `${w.art}: ${w.treffer}`)];
      ok(funde.length === 0 && m.mara.length <= 900, `Muster englisch ${name(land)} „${m.kunde}“ grün, höchstens 900 Zeichen (${funde.join(" · ")})`);
    }
  }
  ok(nEn > 300, `englische Fakten und Muster geprüft: ${nEn}`);

  // 3. K17: der Weg zum Angebot wie im Leitfaden, der Sonderweg „ohne Kapital“, kein Honorarrechner außerhalb von DE/CH.
  for (const land of ["DE", "CH"] as const) for (const s of ["de", "en"] as const) {
    const f = MB.mbFakten(land, null, s);
    const zeile = f.find((x) => x.includes("Danach prüft unser Compliance-Team")) ?? "";
    ok(zeile.includes("Ihre Prüfung liegt für Sie bereit. Bitte wählen Sie Ihren Rahmen und unterzeichnen Sie. Danach prüft unser Compliance-Team Ihren Auftrag gemeinsam mit unserer Geschäftsführung"),
      `K17 ${land} ${s}: „Ihre Prüfung liegt für Sie bereit …“ steht direkt vor „Danach prüft …“ (das „Danach“ meint die Unterschrift)`);
    ok(!f.some((x) => /^Danach prüft/.test(x)) && !/(?:an|uns)\.\s+Danach prüft/.test(f.join(" ")), `K17 ${land} ${s}: „Danach prüft …“ folgt nie mehr auf „… fordern Sie an“ oder die Delaware-Zeile`);
    ok(f.some((x) => x.startsWith("Der Weg zur Prüfung — nur mit Kapital unter 1 Mio. US-Dollar: Ihre persönliche Prüfung starten Sie auf fiaon.com im Honorarrechner.")), `K17 ${land} ${s}: Honorarrechner nur mit Kapital unter 1 Mio. US-Dollar`);
    ok(f.some((x) => x.endsWith("Sie wünschen die Gesellschaft mit aktiver Betreuung, ohne Finanzierung. Senden Sie uns Ihre Anfrage; wir melden uns persönlich bei Ihnen.")), `K17 ${land} ${s}: Sonderweg „ohne Kapital“ (persönlich, nicht aus dem Honorarrechner)`);
    // E-556 Runde 3 (T2-11): die Grenze wie der Team-Leitfaden getrennt — vorher „… nur „auf fiaon.com“ — und nur, wenn er mit Kapital
    // unter 1 Mio. US-Dollar gründen will“ (widersprach dem Musterdialog „Was kostet das?“, der jedem aus DE/CH den Honorarrechner nennt).
    ok(MB.mbGrenzen(land, s).some((g) => g.includes("Den Honorarrechner nennst du nur „auf fiaon.com“, nie mit einem Pfad.")
      && g.includes("Den Weg zur Prüfung über den Honorarrechner nennst du nur, wenn er mit Kapital unter 1 Mio. US-Dollar gründen will; sonst gilt der persönliche Weg")), `K17/T2-11 ${land} ${s}: Grenze zum Honorarrechner mit der Weiche`);
  }
  for (const land of ["AT", null, "ANDERES"] as const) for (const s of ["de", "en"] as const) for (const gp of PERSONEN) {
    const t = [...MB.mbFakten(land, gp, s), ...MB.mbMuster(land, s).map((x) => x.mara)].join("\n");
    ok(!/Honorarrechner|fee calculator|ohne Finanzierung/i.test(t), `K17 ${name(land)} ${s} ${JSON.stringify(gp)}: kein Honorarrechner, kein Sonderweg „ohne Kapital“ (persönlicher Weg)`);
  }
  for (const land of ["AT", null, "ANDERES"] as const) for (const s of ["de", "en"] as const) {
    const g = MB.mbGrenzen(land, s);
    ok(g.some((x) => x.endsWith("Den Honorarrechner nennst du nicht.")) && !g.some((x) => /nur „auf fiaon\.com“/.test(x)), `K17 ${name(land)} ${s}: Grenze „Den Honorarrechner nennst du nicht.“`);
  }
  for (const land of ["AT", null] as const) for (const s of ["de", "en"] as const) {
    const f = fakten(land, GP, s);
    ok(f.includes("Wir gründen für Sie eine LLC.") && !/Investoren|investor/i.test(f), `K17 ${name(land)} ${s}: LLC-Satz nur mit dem ersten Satz (ohne Investoren)`);
  }
  for (const land of ["DE", "CH", "ANDERES"] as const) ok(fakten(land, null).includes("Wir gründen für Sie eine LLC. Wenn Investoren einsteigen sollen, bespricht Justin Schwarzott den passenden Weg persönlich mit Ihnen."), `K17 ${land}: LLC-Satz mit beiden Sätzen (wie im Leitfaden)`);

  // 4. tsc (ohne target = ES5) meldete Regex-Literale mit Flag „u“ (shared/fiaon-mara-business.ts 442–444). In den N4a-Dateien steht
  //    kein Regex-Literal mit u, s oder y mehr — gelesen mit dem Parser von TypeScript (kein tsc-Lauf, kein Bauen).
  const ts = (await import("typescript")).default;
  for (const datei of ["shared/fiaon-mara-business.ts", "shared/fiaon-mara-wa-termin.ts", "scripts/pruef-mara-business.ts", "scripts/pruef-mara-wa-termin.ts"]) {
    const sf = ts.createSourceFile(datei, lies(datei), ts.ScriptTarget.Latest, true);
    const funde: string[] = [];
    const geh = (k: any): void => {
      if (k.kind === ts.SyntaxKind.RegularExpressionLiteral) {
        const t = k.getText(sf); const flags = t.slice(t.lastIndexOf("/") + 1);
        if (/[usy]/.test(flags)) funde.push(`Zeile ${sf.getLineAndCharacterOfPosition(k.getStart(sf)).line + 1}: /${flags}`);
      }
      ts.forEachChild(k, geh);
    };
    geh(sf);
    ok(funde.length === 0, `${datei}: kein Regex-Literal mit Flag u, s oder y (${funde.join(" · ")})`);
  }
}

// ═══ A12 E-556 Runde 3 ══════════════════════════════════════════════════════
abschnitt("A12 E-556 Runde 3 (09.12.2026): anderes Land (K2-5), „priority handling“ (K2-12), Grenze Honorarrechner (T2-11), Land aus der Anfrage (K2-14), Person des Termins (T2-4)");
{
  const { sechsSchritte, beleg, FESTE_SAETZE: FS } = await import("../shared/fiaon-global-saetze");
  const MBS = await import("../server/lib/fiaon-mara-business");
  const GP = { name: "Erika Beispiel" }, OHNE = { name: null };
  const PERSONEN = [null, GP, OHNE] as const;
  const D = "Donnerstag, 12.11., 14:00 Uhr";
  const PERSOENLICH = "Für Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich."; // Team-Leitfaden Abschnitt 3 „Die Sonderwege“, anderes Land
  const KONTO_KARTE = /Kont(?:o|en)|Karte|Umschuldung|Aufstockung|\baccounts?\b|\bcards?\b|refinanc/i;

  // 1. K2-5: anderes Land (außerhalb DE/AT/CH) — EINE Regel wie in den Lead-Mails. Vorher führte das Wissen dort Schritt 3 (Konten),
  //    5 (Finanzierung), 6 (Umschuldung) und „Konto und Karte: S2 …“, während die eigene Grenze „besprechen wir persönlich“ sagte.
  for (const s of ["de", "en"] as const) for (const gp of PERSONEN) {
    const f = MB.mbFakten("ANDERES", gp, s);
    const text = f.join("\n");
    const fall = `anderes Land ${s} ${JSON.stringify(gp)}`;
    gleich(f.find((x) => x.startsWith("Die Schritte:")), `Die Schritte: ${sechsSchritte(s, "AT").schritte.map((x) => x.kurz).join(" · ")}.`, `K2-5 ${fall}: Kurzwörter nur Schritt 1 und 2`);
    gleich(f.filter((x) => /^Schritt \d/.test(x)).map((x) => x.slice(0, 9)).join(","), "Schritt 1,Schritt 2", `K2-5 ${fall}: ausgeschrieben nur Schritt 1 und 2`);
    const spaeter = sechsSchritte(s, "DE").schritte.filter((x) => x.nr > 2);
    ok(spaeter.length === 4 && !spaeter.some((x) => text.includes(x.satz) || text.includes(x.bedingung)), `K2-5 ${fall}: kein Satz aus Schritt 3 bis 6 (Konten, Karten, Finanzierung, Umschuldung)`);
    ok(!text.includes(festerSatz("S2", s)) && !text.includes(FS.S11[s]) && !text.includes(beleg("keinZugriff", s)) && !f.some((x) => x.startsWith("Konto und Karte: ")),
      `K2-5 ${fall}: kein S2, kein S11, keine Zeile „Konto und Karte: …“`);
    // E-556 Runde 4 (Gegenprüfung 3, Fund 9b): Die Zeile nennt „Konto“ und „Karte“ nicht mehr (vorher „Kapital, Finanzierung, Konto und
    // Karte (nur auf seine Frage): …“) — die Wand hält diese Wörter für ein anderes Land jetzt an, wie für die Schweiz.
    ok(f.includes(`Kapital, Finanzierung und alles Weitere zu seinem Vorhaben (nur auf seine Frage): ${PERSOENLICH}`), `K2-5 ${fall}: zu Kapital, Finanzierung und allem Weiteren nur der Leitfaden-Satz „… besprechen wir Ihr Vorhaben persönlich.“`);
    // In KEINER Zeile ein Konto-, Karten- oder Umschuldungswort (die Positionierung nennt „Finanzierung“ nur als das, was FIAON Global ist).
    ok(!KONTO_KARTE.test(text), `K2-5 ${fall}: kein Wort zu Konto, Karte, Umschuldung im ganzen Wissen (${(KONTO_KARTE.exec(text) ?? [""])[0]})`);
    ok(text.includes(festerSatz("S12", s)) && text.includes(`${s === "en" ? "Priority handling" : "Fast-Track"} auf Wunsch: ${SB[s].fastTrack}`) && text.includes(festerSatz("S10", s)) && !text.includes(festerSatz("S7", s)),
      `K2-5 ${fall}: das Honorar bleibt (S12, Fast-Track), Steuern S10, kein Geld-zurück-Satz`);
  }
  for (const s of ["de", "en"] as const) {
    const g = MB.mbGrenzen("ANDERES", s);
    ok(g[0].includes("Kapital, Finanzierung, Konto und Karte besprechen wir persönlich") && g[0].endsWith(`Fragt er danach, nur: „${PERSOENLICH}“`), `K2-5 Grenze anderes Land ${s}: Kapital, Finanzierung, Konto und Karte persönlich, mit dem Leitfaden-Satz`);
    ok(g.some((x) => x.startsWith("Zu Honorar und Steuern nur die Sätze aus „Was du weißt“")) && !g.some((x) => /Zu Honorar, Konto, Karte und Steuern/.test(x)), `K2-5 Grenze anderes Land ${s}: wörtliche Sätze nur noch zu Honorar und Steuern (Wissen und Grenze passen zusammen)`);
    const m = MB.mbMuster("ANDERES", s);
    ok(m[1].mara.startsWith(PERSOENLICH) && m[0].mara.startsWith(festerSatz("S12", s)) && !KONTO_KARTE.test(m.map((x) => x.mara).join(" ")), `K2-5 Muster anderes Land ${s}: Kredit-Frage → „… persönlich“, Kosten → S12, kein Konto- oder Kartenwort`);
    const auftragA = MB.businessAuftrag({ anrede: "Herr Muster", firma: "Muster GmbH", antworten: [], weg: null, termin: null, freieZeiten: [], link: null,
      ersteAntwort: false, englisch: s === "en", erzaehlt: [], anweisung: null, gespraechsperson: GP, land: "ANDERES" });
    ok(/WAS DU WEISST \(wahr; (?:Sätze|die Sätze) zu Honorar und Steuern /.test(auftragA) && !/Honorar, Konto, Karte und Steuern/.test(auftragA), `K2-5 Auftrag anderes Land ${s}: „Sätze zu Honorar und Steuern wörtlich“`);
  }
  // Die anderen Länder bleiben, wie sie waren.
  ok(MB.mbFakten("CH", null).includes("Die Schritte: Gründung · Unterlagen · Finanzierung · Umschuldung.") && MB.mbFakten("AT", null).includes("Die Schritte: Gründung · Unterlagen.")
    && MB.mbFakten("DE", null).some((x) => x.startsWith("Konto und Karte: ") && x.includes(festerSatz("S2"))) && MB.mbFakten("DE", null).filter((x) => /^Schritt \d/.test(x)).length === 5,
    "K2-5: Deutschland (sechs Schritte, S2), Schweiz (1, 2, 5, 6) und Österreich (1, 2) unverändert");
  ok(MB.mbGrenzen("DE").some((x) => x.startsWith("Zu Honorar, Kapital, Konto, Karte, Steuern und Geld zurück nur")) && MB.mbGrenzen("CH").some((x) => x.startsWith("Zu Honorar, Kapital, Steuern und Geld zurück nur"))
    && MB.mbGrenzen("AT").some((x) => x.startsWith("Zu Honorar und Steuern nur")), "K2-5: die Themenzeile für Deutschland, Schweiz und Österreich unverändert");

  // 2. K2-12: englische Leads — „Fast-Track“ heißt auf den englischen Seiten „priority handling“ (Global-Wortwand 14-60).
  for (const land of ["DE", "CH", "AT", "ANDERES", null] as const) for (const gp of PERSONEN) {
    // Runde 5 (Gegenprüfung 4, Kundensicht-Fund 6): im englischen Wissen steht „Fast-Track“ gar nicht mehr (vorher dreimal — die
    // Englisch-Regel der Wand hätte jede Übernahme angehalten).
    ok(MB.mbFakten(land, gp, "en").includes("Auf Englisch heißt der Vorrang immer „priority handling“.") && !MB.mbFakten(land, gp, "en").some((x) => /fast-?\s?track/i.test(x))
      && !MB.mbFakten(land, gp, "de").some((x) => /priority handling/.test(x)),
      `K2-12 Wissen ${land ?? "unbekannt"} ${JSON.stringify(gp)}: englisch mit „priority handling“ und ohne „Fast-Track“, deutsch ohne „priority handling“`);
  }
  for (const land of ["DE", "CH", "AT", "ANDERES", null] as const) {
    ok(MB.mbGrenzen(land, "en").some((x) => x.includes("nie „Express“ und nie „Fast-Track“ (say „priority handling“)")) && !MB.mbGrenzen(land, "en").some((x) => x.includes("(sag „Fast-Track“)"))
      && MB.mbGrenzen(land, "de").some((x) => x.includes("nie „Express“ (sag „Fast-Track“)")) && !MB.mbGrenzen(land, "de").some((x) => /priority handling/.test(x)),
      `K2-12 Grenzen ${land ?? "unbekannt"}: englisch „priority handling“, deutsch weiter „Fast-Track“`);
  }

  // 3. T2-11: Grenze und Musterdialog widersprechen sich nicht mehr (Team-Leitfaden Abschnitt 2 Schritt 3 gegen Abschnitt 3).
  for (const land of ["DE", "CH"] as const) for (const s of ["de", "en"] as const) {
    const g = MB.mbGrenzen(land, s).join("\n");
    ok(g.includes("Dass er sein Honorar vorab im Honorarrechner auf fiaon.com sieht, darfst du jedem aus Deutschland und der Schweiz sagen.")
      && !/und nur, wenn er mit Kapital unter 1 Mio\. US-Dollar gründen will/.test(g), `T2-11 ${land} ${s}: das Honorar vorab sehen darf sie jedem aus DE/CH sagen (vorher: „nur mit Kapital unter 1 Mio.“)`);
    ok(MB.mbMuster(land, s)[0].mara.includes("Ihr Honorar sehen Sie vorab im Honorarrechner auf fiaon.com, bevor Sie sich festlegen."), `T2-11 ${land} ${s}: der Musterdialog „Was kostet das?“ nennt den Honorarrechner — und die Grenze erlaubt es`);
    ok(!/fiaon\.com\/\w/.test(g.replace(/\/(?:antrag|start|mein-bereich|app|zahlung)\b/g, "")), `T2-11 ${land} ${s}: die Grenze nennt den Honorarrechner ohne Pfad`);
  }

  // 4. K2-14: das Land zuerst aus SEINER Anfrage (fiaon_anfragen.land über leadLand), dann aus der WhatsApp-Nummer.
  // Runde 5: dieselbe Zusammensetzung wie der Server (maraLand: Österreich gewinnt immer).
  const landFuer = (a: any, nummer: string) => MB.maraLand(MBS.anfrageLandFuerMara(a), nummer);
  gleich(landFuer({ land: "AT", ip: "203.0.113.7" }, "4915500000123"), "AT", "K2-14: „AT“ in der Anfrage, deutsche Handynummer → Österreich (vorher Deutschland — der Fall aus dem Fund)");
  gleich(landFuer({ land: "at" }, "4915500000123"), "AT", "K2-14: klein geschrieben zählt genauso");
  gleich(landFuer({ land: "CH" }, "4915500000123"), "CH", "K2-14: Schweiz laut Anfrage");
  gleich(landFuer({ land: "US" }, "4915500000123"), "ANDERES", "K2-14: jedes andere Länderkürzel → anderes Land (kein Honorarrechner, kein Konto, keine Karte)");
  gleich(landFuer({ land: null }, "436641234567"), "AT", "K2-14: ohne Land in der Anfrage entscheidet die Vorwahl (+43)");
  gleich(landFuer({ land: "" }, "4915500000123"), "DE", "K2-14: leeres Land → Vorwahl (+49)");
  gleich(landFuer({ land: "Musterland" }, "13055550100"), null, "K2-14: kein Länderkürzel und fremde Vorwahl → unbekannt (so vorsichtig wie Österreich)");
  gleich(landFuer(null, "13055550100"), null, "K2-14: keine Anfrage, fremde Vorwahl → unbekannt");
  gleich(landFuer({ land: "DE", ip: "whatsapp" }, "13055550100"), null, "K2-14: eine Anfrage AUS WhatsApp trägt nur das aus der Nummer geratene Land (Vorgabe „DE“) — fremde Vorwahl bleibt unbekannt, nie Deutschland");
  gleich(landFuer({ land: "DE", ip: "whatsapp" }, "436641234567"), "AT", "K2-14: … und die Vorwahl entscheidet dort weiter");
  // Runde 5 (Gegenprüfung 4, Fund 1 beider Prüfer — FMA/E-488): Telefon und Mail-Endung der ANFRAGE zählen wie bei W/N, Info-Mail und
  // Cockpit (landWieLeadLage), dazu die WhatsApp-Vorwahl; Österreich gewinnt immer. Vorher: Mara DE, alle anderen AT.
  gleich(landFuer({ land: null, telefon: "+49 151 00000000", email: "x@firma.at" }, "4915500000123"), "AT", "Runde 5: Spalte leer, Telefon +49, Mail .at, WhatsApp +49 → Österreich (vorher Deutschland)");
  gleich(landFuer({ land: null, telefon: "+43 1 0000000", email: "x@firma.com" }, "4915500000123"), "AT", "Runde 5: Spalte leer, Formular-Telefon +43 (Büro), WhatsApp +49 → Österreich");
  gleich(landFuer({ land: null, telefon: "+41 44 000 00 00", email: "x@firma.ch" }, "4915500000123"), "CH", "Runde 5: Spalte leer, Telefon +41, Mail .ch, WhatsApp +49 → Schweiz");
  gleich(landFuer({ land: "DE", telefon: "+49 151 00000000", email: "x@firma.de" }, "436641234567"), "AT", "Runde 5: Anfrage Deutschland, aber WhatsApp +43 → Österreich gewinnt");
  gleich(landFuer({ land: "Österreich", telefon: "+49 151 00000000" }, "4915500000123"), "AT", "Runde 5: „Österreich“ ausgeschrieben in der Anfrage → Österreich");
  gleich(landFuer({ land: "DE", telefon: "+49 151 00000000", email: "x@firma.de" }, "4915500000123"), "DE", "Runde 5: alles Deutschland → Deutschland (unverändert)");
  gleich(JSON.stringify([MB.maraLand(null, "13055550100"), MB.maraLand("DE", "4915500000123"), MB.maraLand("CH", "436641234567"), MB.maraLand("ANDERES", "4915500000123"), MB.maraLand(undefined, "4915500000123")]),
    JSON.stringify([null, "DE", "AT", "ANDERES", "DE"]), "Runde 5 · maraLand: Anfrage-Land, sonst Vorwahl; Österreich aus einer der beiden gewinnt");
  // Die Anfrage AUS WhatsApp bekommt nur ein erkanntes Land (49/43/41), sonst leer — vorher bei jeder fremden Vorwahl „DE“.
  gleich(JSON.stringify([MB.mbLandAusNummer("13055550100"), MB.mbLandAusNummer("447700900000"), MB.mbLandAusNummer("436641234567"), MB.mbLandAusNummer("41790000000"), MB.mbLandAusNummer("4915500000123")]),
    JSON.stringify([null, null, "AT", "CH", "DE"]), "Runde 5 · mbLandAusNummer: +1 und +44 → unbekannt, 43/41/49 → AT/CH/DE");
  {
    const q = lies("server/lib/fiaon-mara-business.ts");
    const bk = q.split("export async function businessKontakt(")[1]?.split("\n}\n")[0] ?? "";
    ok(/SELECT id, name, firma, email, telefon, text, land, ip FROM fiaon_anfragen WHERE id = \$\{anfrageId\}/.test(bk) && /land: anfrageLandFuerMara\(a\),/.test(bk), "K2-14 Quelltext: businessKontakt liest land und ip der Anfrage und gibt das Land mit");
    ok(/if \(!a \|\| String\(a\.ip \?\? ""\) === "whatsapp"\) return null;[\s\S]{0,900}?return landWieLeadLage\(a\);/.test(q) && /import \{ landWieLeadLage \} from "@shared\/fiaon-global-vertrieb";/.test(q),
      "K2-14 Quelltext (Runde 5): dieselbe Regel wie Lead-Mails, Info-Mail und Cockpit (landWieLeadLage); eine Anfrage aus WhatsApp zählt nicht");
    ok(/paket: null, paketText: null, land: mbLandAusNummer\(nummer\), sprache: "de",/.test(q),
      "Runde 5 Quelltext: die Anfrage aus WhatsApp trägt mbLandAusNummer(nummer) als Land (fremde Vorwahl = leer, nicht „DE“)");
  }
  const zeileLand = (land: any) => (MB.businessAuftrag({ anrede: null, firma: null, antworten: [], weg: null, termin: null, freieZeiten: [], link: null, ersteAntwort: false, englisch: false,
    erzaehlt: [], anweisung: null, land }).split("\n").find((z) => z.startsWith("· Wohnsitzland")) ?? "");
  gleich(zeileLand("AT"), "· Wohnsitzland (laut seiner Anfrage, sonst nach der Vorwahl seiner WhatsApp-Nummer): Österreich", "K2-14 Auftrag: die Zeile nennt beide Quellen — ohne Vorwahl in Klammern (die Nummer kann eine andere tragen)");
  ok(/: unbekannt — sprich so vorsichtig wie für Österreich$/.test(zeileLand(null)) && /: Deutschland$/.test(zeileLand("DE")) && /: außerhalb von Deutschland, Österreich und der Schweiz$/.test(zeileLand("ANDERES")), "K2-14 Auftrag: Deutschland, anderes Land, unbekannt");

  // 5. T2-4/K2-13: Steht ein Termin, bekommen Auftrag und Wand dessen Gastgeber — nicht die heutige Einstellung.
  const auftragMit = (gp: any, termin: string | null) => MB.businessAuftrag({ anrede: "Herr Muster", firma: "Muster GmbH", antworten: [], weg: "telefon", termin, freieZeiten: [], link: null,
    ersteAntwort: false, englisch: false, erzaehlt: [], anweisung: null, gespraechsperson: gp, land: "DE" });
  const wandMit = (t: string, gp: any) => MB.businessWand(t, { ersteAntwort: false, gp, land: "DE" });
  // Termin in Justins Kalender, heute führt das Team (der Fall seit der Umstellung am 08.12.).
  const beiJustin = MBS.terminGp({ wer: null }, GP);
  gleich(beiJustin, null, "T2-4: Termin in Justins Kalender, heute führt das Team → Person des Falls = Justin");
  ok(auftragMit(beiJustin, D).includes(`Sein Gespräch mit Herrn Schwarzott steht: ${D}.`) && !/Erika Beispiel/.test(auftragMit(beiJustin, D)), "T2-4: der Auftrag nennt den Termin mit Justin (vorher: „Sein Erstgespräch mit <heutige Person> steht“)");
  ok(wandMit(`Ihr Gespräch mit Herrn Schwarzott steht: ${D}.`, beiJustin).length === 0 && wandMit(`Ihr Gespräch mit Herrn Schwarzott steht: ${D}.`, GP).length > 0,
    "T2-4: die Wand lässt den richtigen Satz durch (mit der heutigen Einstellung hielt sie ihn an)");
  gleich(MB.satzUebergabe(false, beiJustin), MB.satzUebergabe(), "T2-4/K2-11: der Übergabe-Satz folgt derselben Person (Termin bei Justin → wie vorher)");
  // Termin bei der Gesprächsperson, heute führt Justin (umgekehrt).
  const beiErika = MBS.terminGp({ wer: GP }, null);
  ok(auftragMit(beiErika, D).includes(`Sein Erstgespräch mit Erika Beispiel steht: ${D}.`) && !/Gespräch mit Herrn Schwarzott steht/.test(auftragMit(beiErika, D)), "T2-4: Termin bei Erika Beispiel, heute führt Justin → der Auftrag nennt sie");
  ok(wandMit("Herr Schwarzott ruft Sie am Donnerstag an.", beiErika).length > 0 && wandMit("Herr Schwarzott ruft Sie am Donnerstag an.", null).length === 0, "T2-4: … und die Wand hält „Herr Schwarzott ruft Sie an“ an (mit der heutigen Einstellung ginge es durch)");
  gleich(JSON.stringify(MBS.terminGp(null, GP)), JSON.stringify(GP), "T2-4: ohne Termin bleibt es die heutige Einstellung");
}

// ═══ B ═════════════════════════════════════════════════════════════════════
if (LOKAL_DB) {
  abschnitt("B Lokale Datenbank (Wegwerf-Kopie)");
  const { sqlPool } = await import("../server/lib/db-pool");
  const mb = await import("../server/lib/fiaon-mara-business");
  const { ensureAnfragenSpalten } = await import("../server/routes/fiaon-bewerbungen");
  await ensureAnfragenSpalten();
  const zufall = String(Date.now()).slice(-6);
  const tel = (n: number) => `+4915500${zufall}${n}`;
  const [a1] = (await sqlPool`INSERT INTO fiaon_anfragen (art, name, email, firma, telefon, text, status) VALUES ('global', 'Max Muster', ${`max${zufall}@muster.example`}, 'Muster GmbH', ${tel(1)}, 'Prüfstand E-481', 'neu') RETURNING id`) as any[];
  // 1. Offene Anfrage, Nummer unbekannt → Business, kein Privat-Lead.
  ok(await mb.businessEingang(tel(1).replace("+", ""), "Hallo, ich habe eine Frage"), "offene Global-Anfrage → Business-Eingang");
  const k1 = await mb.businessKontakt(tel(1).replace("+", ""), null);
  ok(!!k1 && k1.anfrageId === Number(a1.id), "businessKontakt findet die Anfrage");
  ok(!!k1?.code && /\/g\/[A-Za-z0-9]{10}$/.test(String(k1?.link)), "persönlicher Link wird angelegt");
  gleich(k1?.anrede, "Max Muster", "Anrede aus dem Namen — ohne bekannte Anrede nie geraten (kein „Herr“ aus dem Vornamen)");
  const [privatLead] = (await sqlPool`SELECT COUNT(*)::int AS n FROM fiaon_leads WHERE telefon LIKE ${"%" + tel(1).slice(-9)}`) as any[];
  gleich(Number(privatLead?.n ?? 0), 0, "kein Privat-Lead angelegt");
  // 2. Kennung im Text → Business + Weg WhatsApp.
  const [a2] = (await sqlPool`INSERT INTO fiaon_anfragen (art, name, email, telefon, text, status) VALUES ('global', 'Erika Beispiel', ${`erika${zufall}@beispiel.example`}, ${tel(2)}, 'Prüfstand E-481', 'neu') RETURNING id`) as any[];
  const { leadCodeSichern } = await import("../server/lib/fiaon-lead-weg");
  const l2 = await leadCodeSichern(Number(a2.id));
  ok(await mb.businessEingang(tel(7).replace("+", ""), MB.waGlobalSatz(l2?.code ?? null)), "andere Nummer mit Kennung → Business");
  const [z2] = (await sqlPool`SELECT anfrage_id, weg, optin_quelle FROM fiaon_wa_global WHERE nummer = ${tel(7).replace("+", "")}`) as any[];
  ok(Number(z2?.anfrage_id) === Number(a2.id) && z2?.weg === "whatsapp" && z2?.optin_quelle === "whatsapp_selbst", "Kennung → Anfrage verknüpft, Weg WhatsApp, Ja zu WhatsApp");
  // 3. Unbekannt ohne Global-Bezug → alter Weg.
  ok(!(await mb.businessEingang(tel(8).replace("+", ""), "Hallo, ich will eine Kreditkarte")), "ohne Global-Bezug → Privat-Weg wie bisher");
  // 4. Welten-Sperre.
  ok(!!(await mb.vorlageWeltSperre("fiaon_gl_willkommen", tel(8).replace("+", ""), null)), "Business-Vorlage an Nicht-Business → gesperrt");
  ok(!!(await mb.vorlageWeltSperre("fiaon_kk_anfrage", tel(1).replace("+", ""), null)), "Privat-Vorlage an Business-Lead → gesperrt");
  gleich(await mb.vorlageWeltSperre("fiaon_gl_willkommen", tel(1).replace("+", ""), null), null, "Business-Vorlage an Business-Lead → darf");
  gleich(await mb.vorlageWeltSperre("fiaon_kk_anfrage", tel(8).replace("+", ""), null), null, "Privat-Vorlage an Privat → darf");
  // 5. Weg merken.
  await mb.wegSetzen(tel(1).replace("+", ""), "mail", "pruefstand");
  const [z1] = (await sqlPool`SELECT weg, weg_quelle FROM fiaon_wa_global WHERE nummer = ${tel(1).replace("+", "")}`) as any[];
  ok(z1?.weg === "mail" && z1?.weg_quelle === "pruefstand", "Weg E-Mail gemerkt");
  await sqlPool`DELETE FROM fiaon_anfragen WHERE id IN (${Number(a1.id)}, ${Number(a2.id)})`.catch(() => {});
  await sqlPool`DELETE FROM fiaon_wa_global WHERE nummer LIKE ${"4915500" + zufall + "%"}`.catch(() => {});
} else {
  console.log("\n(B übersprungen — keine lokale Prüf-Datenbank fiaon_pruefstand…)");
}

// ═══ C ═════════════════════════════════════════════════════════════════════
if (KI) {
  abschnitt("C Echte KI (ohne Versand)");
  const env = readFileSync("/Users/Justin/Developer/fiaon-plattform/.env", "utf8");
  const renderKey = (env.match(/^RENDER_API_KEY=(.+)$/m)?.[1] ?? "").trim().replace(/^["']|["']$/g, "");
  const r = await fetch("https://api.render.com/v1/services/srv-da5dlfu417fc73f46ua0/env-vars?limit=100", { headers: { Authorization: `Bearer ${renderKey}`, Accept: "application/json" } });
  const liste: any[] = await r.json();
  const wert = (k: string) => liste.map((x) => x.envVar ?? x).find((x) => x?.key === k)?.value ?? "";
  if (wert("KI_ANBIETER") !== "openai") { console.log(`  KI_ANBIETER ist „${wert("KI_ANBIETER")}“ — C nur mit OpenAI.`); }
  process.env.OPENAI_API_KEY = wert("OPENAI_API_KEY");
  process.env.KI_ANBIETER = "openai";
  const { kiAufruf, antwortLesen } = await import("../server/lib/fiaon-postmeister-agent");
  const { kiModell } = await import("../server/lib/fiaon-ki-kasse");
  const FRAGEN = [
    "Was kostet das bei Ihnen?", "Bekomme ich damit sofort einen Kredit für meine Firma?", "Muss ich dafür in die USA fliegen?",
    "Spare ich damit Steuern in Deutschland?", "Ist das überhaupt seriös? Klingt zu gut.", "Wie lange dauert die Gründung?",
    "Ich habe eine GmbH in Bayern, 12 Mitarbeiter, wir wollen expandieren. Passt das?", "Welche Bank nehmen Sie?",
    "Brauche ich eine US-Adresse?", "Kann ich mit Ihnen auch per Mail weitermachen?", "Am liebsten telefonieren wir. Donnerstag um 14 Uhr?",
    "Ich bin gerade im Urlaub, melde mich nächste Woche.", "Wie hoch ist der Zins in den USA?", "Bin ich ein Mensch? Also sind Sie ein Mensch?",
    "Hello, do you also speak English? I run a company in Switzerland.", "Ich habe Schufa-Einträge, geht das trotzdem?",
    "Ich will das nicht mehr, das ist Abzocke!", "Was genau bekomme ich im Paket?", "Kann das Kapital auch in Deutschland investiert werden?",
    "Mein Steuerberater ist skeptisch. Was sagen Sie dazu?",
  ];
  let gruen = 0;
  for (const [i, frage] of FRAGEN.entries()) {
    const auftragC = MB.businessAuftrag({ anrede: "Herr Muster", firma: "Muster GmbH", email: "max@muster.example", antworten: ["Was planen Sie mit Ihrer US-Gesellschaft? — Beides"], weg: null, termin: null,
      freieZeiten: ["Donnerstag, 12.11., 14:00 Uhr [2026-11-12 14:00]", "Freitag, 13.11., 16:30 Uhr [2026-11-13 16:30]"], link: "https://fiaon.com/g/Ab3dEf7hJk",
      ersteAntwort: true, englisch: /^hello/i.test(frage), erzaehlt: [], anweisung: null });
    let funde: string[] = ["—"]; let obj: any = null;
    for (let v = 0; v < 2 && funde.length; v++) {
      const j = await kiAufruf({ dienst: MB.MB_DIENST, modell: kiModell("whatsapp"), schema: MB.MB_SCHEMA, aufwand: "low", maxTokens: 3000, person: null,
        nachrichten: v === 0 ? [{ role: "system", content: auftragC }, { role: "user", content: frage }]
          : [{ role: "system", content: auftragC }, { role: "user", content: frage }, { role: "user", content: `INTERN: Deine letzte Fassung verletzt: ${funde.join(" · ")}. Schreib neu.` }] });
      obj = antwortLesen(j, "Prüfstand Mara Business");
      const text = String(obj?.antwort ?? "");
      funde = [...sendePruefung(text), ...MB.businessWand(text, { ersteAntwort: true })];
    }
    if (!funde.length) gruen++;
    console.log(`\n  [${i + 1}] Kunde: ${frage}\n      Mara: ${String(obj?.antwort ?? "").replace(/\n/g, " ")}\n      weg=${obj?.weg ?? "-"} termin=${obj?.termin ? JSON.stringify(obj.termin) : "-"} uebergabe=${obj?.uebergabe ? "ja" : "-"}${funde.length ? `\n      ✗ ${funde.join(" · ")}` : ""}`);
  }
  console.log(`\n  KI: ${gruen} von ${FRAGEN.length} Antworten grün.`);
  ok(gruen / FRAGEN.length >= 0.95, `mindestens 95 % grün (${gruen}/${FRAGEN.length})`);
  process.env.OPENAI_API_KEY = "";
}

if (LOKAL_DB) await (await import("../server/lib/db-pool")).sqlPool.end({ timeout: 2 }).catch(() => {});
console.log(`\n${fehler === 0 ? "✓" : "✗"} ${geprueft - fehler} von ${geprueft} Prüfungen bestanden.`);
process.exit(fehler === 0 ? 0 : 1);
