/**
 * E-665 — Prüfstand: SMS-Code, Vorhaben, Zahlen, Preissatz, Rückruf, Vorführung. Sendet nichts, schreibt nichts.
 * node_modules/.bin/tsx scripts/pruef-e665-pruefung-fertig.ts   (Twilio ist nachgestellt)
 */
delete process.env.FIAON_SMS_PRUEFSTAND; process.env.TWILIO_VERIFY_SERVICE_SID = "VA" + "0".repeat(32);
import * as P from "../shared/fiaon-pruef-phasen";
import * as S from "../server/lib/fiaon-sms-code";
let gut = 0, schlecht = 0;
const ok = (b: unknown, t: string) => { if (b) gut++; else { schlecht++; console.log("FEHLT:", t); } };
const ip = () => `10.0.0.${Math.floor(gut % 250)}-${gut}`;

// ── Nummern ──
for (const n of ["+4915112345678", "+436641234567", "+41791234567"]) ok(P.istMobilnummer(n), `${n.slice(0, 3)}: Handy geht`);
for (const n of ["+498941434379", "+12125550100", "+4319001234", "", null]) ok(!P.istMobilnummer(n as any), `${n}: kein Handy aus DE/AT/CH`);
// 30.12.2026 (Justin): Wohnsitz Österreich mit deutschem oder Schweizer Handy kam nicht weiter. Jetzt zählt die Vorwahl der Nummer, in jeder Schreibweise.
const SCHREIBWEISEN: [string, string[]][] = [
  ["+4915112345678", ["015112345678", "0151 1234 5678", "+4915112345678", "+49 151 12345678", "+49 (0)151 12345678", "+49 ( 0 ) 151 / 123 456-78", "004915112345678", "0049 151 12345678", "49 151 12345678", "+49 0151 12345678", "151 12345678", "\u202a+49 151 12345678\u202c", "0151\u00a012345678"]],
  ["+436641234567", ["06641234567", "0664 123 45 67", "+43 664 1234567", "0043 664 1234567", "43 664 1234567", "664 1234567", "+43 (0) 664 1234567"]],
  ["+41791234567", ["0791234567", "079 123 45 67", "+41791234567", "+41 79 123 45 67", "+41 (0)79 123 45 67", "0041 79 123 45 67", "41 79 123 45 67", "79 123 45 67", "+41 079 123 45 67", "079/123.45.67"]],
];
for (const [soll, liste] of SCHREIBWEISEN) for (const land of ["DE", "AT", "CH", null] as const) {
  const falsch = liste.filter((x) => P.mobilNummer(x, land) !== soll);
  ok(!falsch.length, `${soll.slice(0, 3)} erkannt bei Wohnsitz ${land ?? "offen"} (${liste.length} Schreibweisen)${falsch.length ? ` — nicht: ${falsch.join(" | ")}` : ""}`);
}
for (const n of ["089 41434379", "+49 89 41434379", "+44 7700 900123", "+423 660 1234", "0171", "", "abc", null]) ok(P.mobilNummer(n as any, "AT") === null, `${n}: kein Handy aus DE/AT/CH, keine geratene Vorwahl`);

// ── Twilio nachgestellt: jeder Ausgang ──
const rufe: any[] = []; let antwort: any = { status: 201, body: { status: "pending" } };
S.smsRufSetzen(async (pfad, form) => { rufe.push({ pfad, form }); return antwort; });
ok((await S.smsCodeSenden({ nummer: "+4915112340001", ip: ip(), schluessel: "a" })).ok, "pending → gesendet");
ok(rufe[0].form.Channel === "sms" && rufe[0].form.Locale === "de" && rufe[0].form.To === "+4915112340001", "SMS auf Deutsch an die Nummer");
ok((await S.smsCodeSenden({ nummer: "+498941434379", ip: ip(), schluessel: "a" }) as any).art === "nummer" && rufe.length === 1, "Festnetz: gar kein Ruf bei Twilio");
antwort = { status: 400, body: { code: 60200, message: "bad" } };
ok((await S.smsCodeSenden({ nummer: "+4915112340002", ip: ip(), schluessel: "b" }) as any).art === "ausfall", "Fehler bei Twilio → Ausfall, der Kunde darf weiter");
antwort = { status: 201, body: { status: "pending" } };
let letzte: any; for (let i = 0; i < 6; i++) letzte = await S.smsCodeSenden({ nummer: "+4915112340003", ip: ip(), schluessel: `c${i}` });
ok(!letzte.ok && letzte.art === "bremse", "zu viele Codes an eine Nummer → Bremse");
antwort = { status: 200, body: { status: "approved", valid: true } };
ok((await S.smsCodePruefen({ nummer: "+4915112340001", code: "123 456", ip: ip() })).ok, "richtiger Code (auch mit Leerzeichen)");
antwort = { status: 200, body: { status: "pending", valid: false } };
ok((await S.smsCodePruefen({ nummer: "+4915112340001", code: "111111", ip: ip() }) as any).art === "falsch", "falscher Code");
const vorher = rufe.length; ok((await S.smsCodePruefen({ nummer: "+4915112340001", code: "12", ip: ip() }) as any).art === "falsch" && rufe.length === vorher, "zu kurzer Code fragt Twilio nicht");
antwort = { status: 404, body: { code: 20404 } };
ok((await S.smsCodePruefen({ nummer: "+4915112340001", code: "111111", ip: ip() }) as any).art === "abgelaufen", "404 → neuer Code");

// ── Angaben ──
for (const [r, w] of [["1.250,50", 1251], ["1250 €", 1250], ["12.000", 12000], ["850", 850], ["0", 0], ["abc", null], ["-5", null], ["1.2.3", null]] as const) ok(P.euroLesen(r) === w, `euroLesen ${r} → ${w}`);
ok(!P.vorhabenPruefen({ branche: "x", zwecke: ["ware"] }).ok && !P.vorhabenPruefen({ branche: P.PRUEF_BRANCHEN[0].wert, zwecke: [] }).ok && !P.vorhabenPruefen(null).ok, "Vorhaben: fremde oder leere Wahl geht nicht");
const v = P.vorhabenPruefen({ branche: P.PRUEF_BRANCHEN[1].wert, zwecke: ["ware", "fremd", "team"] }); ok(v.ok && v.wert.zwecke.join() === "ware,team", "Vorhaben: nur bekannte Zwecke bleiben");
ok(!P.zahlenPruefen({ umsatz: "u100", einkommen: "2-4" }).ok, "Kredite muss beantwortet sein");
ok((P.zahlenPruefen({ umsatz: "u100", einkommen: "2-4", kredite: true, rateEur: "", restEur: "5" }) as any).feld === "rateEur", "Kredite ja → Rate fehlt");
const z = P.zahlenPruefen({ umsatz: "u100", einkommen: "2-4", kredite: false, rateEur: "9" }); ok(z.ok && z.wert.rateEur === null, "keine Kredite → keine Rate");

// ── Rückruf ──
const zt = P.rueckrufZeiten("2026-12-30", 17 * 60 + 30, (iso) => iso === "2027-01-01");
ok(zt.length === 6 && zt[0].wert.startsWith("2026-12-31") && !zt.some((x) => /2027-01-0[123]/.test(x.wert)), "Rückruf: abends erst morgen, kein Feiertag, kein Wochenende");

// ── Preissatz: vollständig und ruhig ──
const satz = P.pruefKostenSatz({ annahme: "2.799 €", leistung: "Gründung", zahlbar: "sofort", honorar: "8.870 €", honorarWann: "mit der Eintragung", jahr: "699 €" });
ok(/heute zahlen Sie nichts/.test(satz) && ["2.799 €", "8.870 €", "699 €"].every((x) => satz.includes(x)) && /ist Ihr Vertrag geschlossen/.test(satz), "Preissatz nennt alle Beträge und wann der Vertrag entsteht");

// ── Vorführung ──
const V = await import("../server/lib/fiaon-pruef-vorfuehrung");
const k = V.vorfuehrungSchluessel(1);
ok(V.vorfuehrungGueltig(k) && !V.vorfuehrungGueltig(k, Date.now() + 2 * 864e5) && !V.vorfuehrungGueltig(k.slice(0, -1) + (k.endsWith("A") ? "B" : "A")) && !V.vorfuehrungGueltig("") && !V.vorfuehrungGueltig(`${Number(k.split(".")[0]) + 999}.${k.split(".")[1]}`), "Schlüssel: gültig, abgelaufen, verfälscht, verlängert");
process.env.GLOBAL_VERKAUF ??= '{"an":true,"buerginRegister":"PRUEF665X","buerginAktiv":true,"kursUsdJeEur":1.0711,"kursDatum":"2026-12-29","team":[],"tagesGrenze":25}';
let stand: any = { lead: { vorname: "Mara<b>", nachname: "Muster", email: "mara@example.org", telefon: "0151 12340009", land: "DE" }, usd: 250000, daten: {} };
const ruf = async (was: string, eingabe: any = {}) => { const r = await V.vorfuehrungSchritt(was, { stand, eingabe }, { ip: "10.9.9.9", userAgent: "pruef" } as any); if ((r.body as any).stand) stand = (r.body as any).stand; return r as { status: number; body: any }; };
const llc = { wunsch: "MUSTER HOLDINGS", ausweich: [], alternative1: "", alternative2: "" };
ok((await ruf("annahme")).status === 409, "Annahme ohne Unterschrift geht nicht");
const s0 = await ruf("sicht"); ok(s0.status === 200 && s0.body.sicht.phasen && !/<b>/.test(JSON.stringify(s0.body.sicht.phasen)), "Sicht kommt, Namen werden gesäubert");
ok((await ruf("pruef-phase", { phase: "person" })).status === 409, "Person ohne Angaben geht nicht");
const phaseV = await ruf("pruef-phase", { phase: "vorhaben", branche: P.PRUEF_BRANCHEN[0].wert, zwecke: ["ware"] }); ok(phaseV.status === 200 && stand.daten.vorhaben, "Vorhaben steht im Stand");
await ruf("pruef-phase", { phase: "zahlen", umsatz: "u100", einkommen: "2-4", kredite: false }); ok(stand.daten.zahlen, "Zahlen stehen im Stand");
ok((await ruf("pruef-phase", { phase: "gesamt", laufzeitJahre: 10, llc })).status === 409, "Gesamtprüfung ohne Angaben geht nicht");
ok((await ruf("kapital-rahmen", { usd: 300000 })).status === 200 && stand.usd === 300000 && (await ruf("kapital-rahmen", { usd: 7 })).status === 400, "Rahmen: gültig und ungültig");
ok((await ruf("gibt-es-nicht")).status === 404, "unbekannter Schritt");
const m = await ruf("mail"); ok(m.status === 200 && /Prüfung starten/.test(m.body.mail.html) && !/Mara<b>/.test(m.body.mail.html), "Prüf-Mail mit Knopf und gesäubertem Namen");
console.log(`E-665: ${gut} gut, ${schlecht} offen`); process.exit(schlecht ? 1 : 0);
