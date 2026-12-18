// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-585 — Hotline, Handy-Brücke, Leitungstest, Messwerte
//
// Läuft OHNE Datenbank und ohne echte Anrufe: DATABASE_URL zeigt auf eine
// Attrappe (127.0.0.1:1, nichts antwortet), Läufe sind aus (CRONS=aus), und
// geprüft wird nur, was ohne Datenbank entscheidet — die TwiML-Bausteine, die
// Stufenwahl (mit vorgegebener Lage), die Signaturwand der Twilio-Adressen und
// die Ton-Dateien. Aufruf: npx tsx scripts/pruef-telefon-hotline-e585.ts
// ═══════════════════════════════════════════════════════════════════════════
process.env.DATABASE_URL = "postgres://pruef:pruef@127.0.0.1:1/keine_datenbank";
process.env.CRONS = "aus";
process.env.NODE_ENV = "test";
process.env.TWILIO_AUTH_TOKEN = "pruefstand-geheim";
process.env.TWILIO_CALLER_ID = "+498941434379";

import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";

let gruen = 0;
let rot = 0;
function ok(name: string, bedingung: boolean, hinweis = ""): void {
  if (bedingung) { gruen++; console.log(`  ok    ${name}`); }
  else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${hinweis}` : ""}`); }
}
const titel = (t: string) => console.log(`\n${t}`);

async function main(): Promise<void> {
  const express = (await import("express")).default;
  const app = express();
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", () => r()));
  const port = (server.address() as AddressInfo).port;
  // Die Signatur wird über APP_BASE_URL gerechnet — hier die Prüfadresse.
  process.env.APP_BASE_URL = `http://127.0.0.1:${port}`;

  const h = await import("../server/lib/fiaon-hotline");
  const { signaturBauen } = await import("../server/lib/fiaon-aras-twilio-client");
  const router = (await import("../server/routes/fiaon-telefonie")).default;
  app.use("/api/fiaon", router);

  // ── 1. Reine Bausteine ────────────────────────────────────────────────────
  titel("1. Sprache, Handynummer, Berliner Zeit, „verbunden?“");
  ok("089 → Deutsch", h.spracheFuer("+498941434379") === "de");
  ok("London → Englisch", h.spracheFuer("+442071234567") === "en");
  ok("USA → Englisch", h.spracheFuer("+15074315219") === "en");
  ok("0170 … → +49170 …", h.handyNummer("0170 1234567") === "+491701234567", String(h.handyNummer("0170 1234567")));
  ok("Österreich bleibt +43", h.handyNummer("+43 664 1234567") === "+436641234567", String(h.handyNummer("+43 664 1234567")));
  ok("US-Handy erlaubt (+1, E-585 Nachtrag 4)", h.handyNummer("+1 513 555 0100") === "+15135550100", String(h.handyNummer("+1 513 555 0100")));
  ok("UK-Handy erlaubt (+44 7…)", h.handyNummer("+44 7700 900123") === "+447700900123", String(h.handyNummer("+44 7700 900123")));
  ok("UK-Festnetz nicht (nur Handy)", h.handyNummer("+44 20 7123 4567") === null);
  ok("andere Länder nicht (z. B. Frankreich)", h.handyNummer("+33 6 12 34 56 78") === null);
  ok("US-Nummer mit falscher Länge nicht", h.handyNummer("+1 513 555 010") === null);
  ok("leer → null", h.handyNummer("") === null);
  const winter = h.berlinJetzt(new Date("2026-12-17T09:30:00Z"));
  ok("Do 17.12. 09:30 UTC = Do 10:30 Berlin", winter.wochentag === 4 && winter.hhmm === "10:30", JSON.stringify(winter));
  const sommer = h.berlinJetzt(new Date("2026-07-06T07:05:00Z"));
  ok("Mo 06.07. 07:05 UTC = Mo 09:05 Berlin (Sommerzeit)", sommer.wochentag === 1 && sommer.hhmm === "09:05", JSON.stringify(sommer));
  const mitternacht = h.berlinJetzt(new Date("2026-12-20T23:30:00Z"));
  ok("So 23:30 UTC = Mo 00:30 Berlin", mitternacht.wochentag === 1 && mitternacht.hhmm === "00:30", JSON.stringify(mitternacht));
  ok("DialBridged=true → verbunden", h.wurdeVerbunden({ DialBridged: "true", DialCallStatus: "completed" }));
  ok("Mailbox des Mitarbeiters (completed, nicht verbunden) → NICHT verbunden",
    !h.wurdeVerbunden({ DialBridged: "false", DialCallStatus: "completed" }));
  ok("ohne DialBridged: completed → verbunden", h.wurdeVerbunden({ DialCallStatus: "completed" }));
  ok("no-answer → nicht verbunden", !h.wurdeVerbunden({ DialCallStatus: "no-answer" }));

  // ── 2. Wer klingelt? (Lage vorgegeben, keine Datenbank) ───────────────────
  titel("2. Stufen: Zuständiger zuerst, dann Team — Browser vor Handy");
  const dienst = [
    { agentId: 10, name: "A", handy: "+491701111111" },
    { agentId: 505, name: "B", handy: "+436641234567" },
    { agentId: 12, name: "C", handy: "+491702222222" },
    { agentId: 13, name: "D", handy: null },
  ];
  const vorab = { rechner: new Set([12]), dienst };
  // Justin 17.12., 14:10: „es soll bei JEDEM klingeln, wer zuerst rangeht, passt"
  const alle = await h.hotlineZiele(undefined, vorab);
  ok("Alle gleichzeitig: wer im Office ist (Browser) + wer im Dienst ist (Handy)",
    JSON.stringify(alle.map((z) => `${z.art}:${z.agentId}`)) === JSON.stringify(["browser:12", "handy:10", "handy:505"]), JSON.stringify(alle));
  ok("Am Rechner → nur Browser, NIE zusätzlich das Handy", !alle.some((z) => z.art === "handy" && z.agentId === 12));
  ok("Im Dienst ohne Handynummer klingelt nichts", !alle.some((z) => z.agentId === 13));
  const runde2 = await h.hotlineZiele(undefined, vorab, ["+491701111111"]);
  ok("Runde 2: die Handy-Mailbox aus Runde 1 klingelt nicht noch einmal, alle anderen schon",
    JSON.stringify(runde2.map((z) => `${z.art}:${z.agentId}`)) === JSON.stringify(["browser:12", "handy:505"]), JSON.stringify(runde2));
  const ohneBrowser = await h.hotlineZiele(undefined, vorab, ["client:agent-12"]);
  ok("Runde 2 kann auch einen Browser herausnehmen", !ohneBrowser.some((z) => z.art === "browser" && z.agentId === 12));
  const niemand = await h.hotlineZiele(undefined, { rechner: new Set(), dienst: [] });
  ok("Niemand erreichbar → keine Ziele (dann Mailbox)", niemand.length === 0);
  const viele = await h.hotlineZiele(undefined, {
    rechner: new Set(Array.from({ length: 14 }, (_, i) => 100 + i)), dienst: [],
  });
  ok("Höchstens 10 Ziele in einem <Dial> (Twilio-Grenze)", viele.length === 10, String(viele.length));

  const quelle = readFileSync("server/lib/fiaon-hotline.ts", "utf8");
  const dienstSql = quelle.slice(quelle.indexOf("export async function dienstJetzt"), quelle.indexOf("/** Echte, aktive Mitarbeiter"));
  ok("Handy nur für Mitarbeiter, die in den letzten 21 Tagen im Office waren (nie Ehemalige)",
    /fiaon_praesenz/.test(dienstSql) && /HANDY_NUR_WENN_IM_OFFICE_TAGE/.test(dienstSql) && h.HANDY_NUR_WENN_IM_OFFICE_TAGE === 21);

  const amRechnerSql = quelle.slice(quelle.indexOf("async function amRechner"), quelle.indexOf("// ── FIAON GLOBAL"));
  ok("Prüfkonto des Chefs klingelt mit (Mensch dahinter), Prüfstands-Attrappen nicht",
    /NOT \(COALESCE\(is_test_account, FALSE\) AND NOT COALESCE\(pruefkonto, FALSE\)\)/.test(amRechnerSql), amRechnerSql.slice(0, 300));

  // ── 3. TwiML ──────────────────────────────────────────────────────────────
  titel("3. TwiML: Klingeln, Rückfrage, Mailbox, Handy-Brücke");
  const dial = h.twimlDial({
    ziele: alle, sek: 20, stufe: 2, anrufId: 77, sprache: "en", anrufer: "+49 30 1234 & Co", hotlineNummer: "+498941434379",
    aufnahmeCallback: `${process.env.APP_BASE_URL}/api/fiaon/telefon/aufnahme?anruf=77`,
  });
  ok("Browser-Ziel mit Identität und Anrufer-Parameter",
    /<Client><Identity>agent-12<\/Identity><Parameter name="anrufer" value="\+49 30 1234 &amp; Co"\/>/.test(dial), dial);
  ok("Zwei Handys mit Rückfrage-Adresse (Taste 1, Sprache dabei)", (dial.match(/<Number url="[^"]*\/api\/fiaon\/telefon\/hotline\/frage\?anruf=77&amp;agent=\d+&amp;sprache=en"/g) || []).length === 2, dial);
  ok("Absender = Hotline-Nummer (Handy zeigt FIAON)", dial.includes('callerId="+498941434379"'));
  ok("Nächste Runde über action mit ?stufe=2&sprache=en&anruf=77",
    /action="[^"]*\/api\/fiaon\/telefon\/eingehend\/nach-dial\?anruf=77&amp;stufe=2&amp;sprache=en"/.test(dial), dial);
  ok("Browser erfährt die Sprache (Parameter sprache=en)", dial.includes('<Parameter name="sprache" value="en"/>'));
  ok("Klingeln 20 s, answerOnBridge, Aufnahme ab Abnehmen",
    dial.includes('timeout="20"') && dial.includes('answerOnBridge="true"') && dial.includes('record="record-from-answer-dual"'));
  const mb = h.twiml(h.twimlMailbox({ anrufId: 77, sprache: "de" }));
  ok("Mailbox: Studio-Ansage, Signalton, Nachricht an /hotline/mailbox",
    mb.includes("/ton/mailbox_de.wav") && mb.includes('playBeep="true"') && mb.includes("/api/fiaon/telefon/hotline/mailbox?anruf=77"), mb);
  ok("Englische Mailbox für London/USA", h.twimlMailbox({ anrufId: 1, sprache: "en" }).includes("/ton/mailbox_en.wav"));
  const frage = h.twimlFrage({ wer: "Max <Muster>", anrufId: 77, agentId: 10, sprache: "en" });
  ok("Rückfrage sagt dem Mitarbeiter, dass der Anrufer Englisch spricht", frage.includes("Der Anrufer spricht Englisch."));
  ok("Rückfrage: eine Ziffer, Name sicher eingebettet, Ziel /hotline/annehmen",
    frage.includes('numDigits="1"') && frage.includes("Max &lt;Muster&gt;") && frage.includes("/api/fiaon/telefon/hotline/annehmen?anruf=77&amp;agent=10"), frage);
  const br = h.twimlBrueckeFrage({ wen: "Frau Beispiel", anrufId: 5 });
  ok("Handy-Brücke: erst die 1, dann /bruecke/los", br.includes('numDigits="1"') && br.includes("/api/fiaon/telefon/bruecke/los?anruf=5"), br);

  // ── 4. Die Twilio-Adressen: Signaturwand ──────────────────────────────────
  titel("4. Twilio-Adressen nehmen nur Anfragen mit gültiger Signatur an");
  const senden = async (pfad: string, body: Record<string, string>, signieren: boolean) => {
    const url = `${process.env.APP_BASE_URL}${pfad}`;
    const kopf: Record<string, string> = { "Content-Type": "application/x-www-form-urlencoded" };
    if (signieren) kopf["X-Twilio-Signature"] = signaturBauen(process.env.TWILIO_AUTH_TOKEN!, url, body);
    const r = await fetch(url, { method: "POST", headers: kopf, body: new URLSearchParams(body).toString() });
    return { status: r.status, text: await r.text() };
  };
  for (const pfad of ["/api/fiaon/telefon/hotline/frage?agent=10", "/api/fiaon/telefon/hotline/annehmen?agent=10",
    "/api/fiaon/telefon/hotline/mailbox?anruf=1", "/api/fiaon/telefon/hotline/ende", "/api/fiaon/telefon/bruecke/twiml?anruf=1",
    "/api/fiaon/telefon/bruecke/los?anruf=1", "/api/fiaon/telefon/bruecke/status?anruf=1"]) {
    const r = await senden(pfad, { CallSid: "CA0", Digits: "1" }, false);
    ok(`ohne Signatur abgelehnt: ${pfad.split("?")[0]}`, r.status === 403, `${r.status}`);
  }
  const gefaelscht = await (async () => {
    const url = `${process.env.APP_BASE_URL}/api/fiaon/telefon/hotline/annehmen?agent=10`;
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "X-Twilio-Signature": "falsch" }, body: "Digits=1" });
    return r.status;
  })();
  ok("gefälschte Signatur abgelehnt", gefaelscht === 403, String(gefaelscht));
  const fr = await senden("/api/fiaon/telefon/hotline/frage?agent=10", { CallSid: "CA1" }, true);
  ok("Rückfrage mit Signatur: unbekannter Anrufer wird so angesagt", fr.status === 200 && fr.text.includes("einer unbekannten Nummer"), `${fr.status} ${fr.text.slice(0, 200)}`);
  const an2 = await senden("/api/fiaon/telefon/hotline/annehmen?agent=10", { Digits: "2" }, true);
  ok("Taste 2 → auflegen (nicht verbinden)", an2.text.includes("<Hangup/>"), an2.text);
  const an1 = await senden("/api/fiaon/telefon/hotline/annehmen?agent=10", { Digits: "1" }, true);
  ok("Taste 1 → leere Antwort = durchstellen", /<Response\/>/.test(an1.text) && !an1.text.includes("Hangup"), an1.text);
  const nichts = await senden("/api/fiaon/telefon/bruecke/los?anruf=1", {}, true);
  ok("Handy-Brücke ohne Taste → auflegen, Kunde wird nicht gewählt", nichts.text.includes("<Hangup/>") && !nichts.text.includes("<Dial"), nichts.text);

  // ── 5. Stufen über `action` (ohne Datenbank: ohne CallSid) ────────────────
  titel("5. Nach dem Klingeln: verbunden → Ende, sonst nächste Stufe / Mailbox");
  const v = await senden("/api/fiaon/telefon/eingehend/nach-dial?stufe=1&anruf=9", { DialBridged: "true", DialCallStatus: "completed" }, false);
  ok("verbunden → auflegen nach dem Gespräch", v.text.includes("<Hangup/>") && !v.text.includes("<Record"), v.text);
  const m2 = await senden("/api/fiaon/telefon/eingehend/nach-dial?stufe=1&anruf=9", { DialCallStatus: "no-answer", To: "+498941434379" }, false);
  ok("Niemand nimmt ab → Mailbox (vorher: Auflegen ohne Ansage)", m2.text.includes("<Record") && m2.text.includes("/ton/mailbox_de.wav"), m2.text);
  const mvb = await senden("/api/fiaon/telefon/eingehend/nach-dial?stufe=2&anruf=9", { DialBridged: "false", DialCallStatus: "completed" }, false);
  ok("Private Mailbox nahm ab (nicht verbunden) → trotzdem unsere Mailbox", mvb.text.includes("<Record"), mvb.text);
  const en = await senden("/api/fiaon/telefon/eingehend/nach-dial?stufe=2", { DialCallStatus: "no-answer", To: "+442071234567" }, false);
  const enWahl = await senden("/api/fiaon/telefon/eingehend/nach-dial?stufe=2&sprache=en", { DialCallStatus: "no-answer", To: "+498941434379" }, false);
  ok("Sprachwahl Englisch auf der 089 → englische Mailbox", enWahl.text.includes("/ton/mailbox_en.wav"), enWahl.text);
  // Datenbank weg (hier: Attrappe) mitten zwischen zwei Stufen → nie auflegen, sondern Mailbox.
  // Runde 1: eine Handy-Mailbox nahm ab (completed, nicht verbunden) — hier ist sonst niemand erreichbar (Attrappen-DB) → Mailbox.
  const r1mb = await senden("/api/fiaon/telefon/eingehend/nach-dial?stufe=1&anruf=9", { DialCallStatus: "completed", DialBridged: "false", DialCallSid: "CA123", From: "+491701112223", To: "+498941434379" }, false);
  ok("Runde 1 Handy-Mailbox, sonst niemand erreichbar → unsere Mailbox statt Auflegen", r1mb.text.includes("<Record"), r1mb.text);

  // ── 5b. Begrüßung und Sprachwahl ─────────────────────────────────────────
  titel("5b. Begrüßung, Sprachwahl 1 Deutsch / 2 English");
  const startDe = await h.twimlHotlineStart({ anrufId: 9, anrufer: "+491701112223", hotlineNummer: "+498941434379", sprache: "de", aufnahmeCallback: "x" });
  ok("089: Ansage, dann Sprachwahl (eine Taste, 4 s) mit Weiterleitung zu /hotline/sprache",
    startDe.mitAuswahl && startDe.xml.includes("/ton/begruessung_de.wav") && startDe.xml.includes("/ton/sprachwahl.wav")
    && /<Gather numDigits="1" timeout="4" action="[^"]*\/api\/fiaon\/telefon\/hotline\/sprache\?anruf=9"/.test(startDe.xml)
    && /<Redirect method="POST">[^<]*\/api\/fiaon\/telefon\/hotline\/sprache\?anruf=9<\/Redirect>/.test(startDe.xml), startDe.xml);
  ok("Ohne Tastendruck geht es weiter (Redirect nach dem Gather), nie Stille", startDe.xml.indexOf("<Redirect") > startDe.xml.indexOf("</Gather>"));
  const spOhne = await senden("/api/fiaon/telefon/hotline/sprache?anruf=9", { Digits: "2" }, false);
  ok("Sprachwahl ohne Twilio-Signatur abgelehnt", spOhne.status === 403);
  const sp2 = await senden("/api/fiaon/telefon/hotline/sprache", { Digits: "2", To: "+498941434379" }, true);
  ok("Taste 2: englischer Hinweis (Aufnahme, one moment), dann englisch weiter", sp2.text.includes("/ton/weiter_en.wav") && sp2.text.includes("mailbox_en"), sp2.text);
  const sp1 = await senden("/api/fiaon/telefon/hotline/sprache", { Digits: "1", To: "+498941434379" }, true);
  ok("Taste 1 / keine Taste: deutsch weiter", !sp1.text.includes("weiter_en") && sp1.text.includes("mailbox_de"), sp1.text);
  ok("London-Nummer → englische Mailbox", en.text.includes("/ton/mailbox_en.wav"), en.text);

  // ── 6. Leitungstest ───────────────────────────────────────────────────────
  titel("6. Leitungstest: spielt die Ansage, wählt nichts");
  const lt = await senden("/api/fiaon/telefon/twiml", { From: "client:leitungstest-agent-5", CallSid: "CA9" }, false);
  ok("Leitungstest → <Play> Hotline-Ansage, kein <Dial>", lt.text.includes("/ton/begruessung_de.wav") && !lt.text.includes("<Dial"), lt.text);

  // ── 6b. Prüfanruf des Hotline-Wächters ───────────────────────────────────
  const wa = await senden("/api/fiaon/telefon/eingehend", { From: h.HOTLINE_PRUEFANRUFER, To: "+498941434379", CallSid: "" }, false);
  ok("Hotline-Wächter: Ansage + Mailbox-Ansage, kein Klingeln, keine Aufnahme",
    wa.text.includes("/ton/begruessung_de.wav") && wa.text.includes("/ton/mailbox_de.wav") && !wa.text.includes("<Dial") && !wa.text.includes("<Record"), wa.text);

  // ── 7. Ton-Dateien und Auslieferung ───────────────────────────────────────
  titel("7. Ansagen: Telefonfassung 8 kHz mu-law, mono — und echtes 404 statt HTML");
  for (const n of ["begruessung_de", "begruessung_en", "mailbox_de", "mailbox_en", "sprachwahl", "weiter_en",
    ...["de", "en"].flatMap((sp) => [1, 2, 3, 4, 5, 6].map((k) => `warten_${sp}_${k}`))]) {
    const b = readFileSync(`client/public/ton/${n}.wav`);
    const riff = b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WAVE";
    const format = b.readUInt16LE(20); // 7 = mu-law
    const kanaele = b.readUInt16LE(22);
    const rate = b.readUInt32LE(24);
    const sek = (b.length - 44) / rate;
    ok(`${n}.wav: RIFF/WAVE, mu-law, mono, 8000 Hz, 3–50 s`, riff && format === 7 && kanaele === 1 && rate === 8000 && sek > 3 && sek < 50,
      `riff=${riff} format=${format} kanaele=${kanaele} rate=${rate} sek=${sek.toFixed(1)}`);
  }
  ok("Fehlende .wav/.mp3 bekommen 404 (server/vite.ts)", /webmanifest\|mp3\|wav\)\$/.test(readFileSync("server/vite.ts", "utf8")));

  server.close();
  console.log(`\n${rot === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${rot} rot`);
  process.exit(rot === 0 ? 0 : 1);
}

main().catch((e) => { console.error("ABBRUCH:", e); process.exit(1); });
