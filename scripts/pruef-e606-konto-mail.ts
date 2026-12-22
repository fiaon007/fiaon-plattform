// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: KONTO ERÖFFNEN (AIRWALLEX) · KREDITKARTE BEANTRAGEN (MERCURY) — E-606, 19.12.2026
//
// Rein — keine Datenbank, kein Netz (fetch wirft). Erfundene Beispieldaten (MUSTER VENTURES LLC, *.invalid).
//   A  FESTE WERTE     Links, Marken (KONTO/KREDITKARTE), Stationen, Offenlegung je Anbieter
//   B  DIE MAIL        beide Mails rendern: Offenlegung vor dem Link (HTML und Text), kein fremder Anbieter,
//                      Maskierung der Kundendaten, US-Datum, < 100 KB, kein <script>, Sie-Form, kein „bis zu“
//   C  SPERREN         Mercury ohne Freigabe gesperrt, < 80 Zeichen gesperrt, Pflichtwerte/-anhänge, E-Mail
//   D  ANHÄNGE         nie ein Ausweis, Operating Agreement nur unterschrieben, nur PDF
//   E  KI-TÄTIGKEIT    Vorlage immer ≥ 80; KI-Satz zu kurz/zu lang/verbotene Wörter/Umlaute/Person → Vorlage;
//                      KI-Pause → kein Aufruf; Fehler → Vorlage; guter Satz → „ki“
//   F  QUELLTEXT       Routen (Chefbüro leitung, Freigabe nur Inhaber, Office ohne Back Office), KI nur über openaiFetch,
//                      kein Eingabefeld für die Tätigkeit, Brevo-Kopie nur auf Wunsch, Rundgänge mitgezogen
//
//   env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin node_modules/.bin/tsx scripts/pruef-e606-konto-mail.ts   (Exit 1 bei ROT)
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import path from "node:path";

globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;
const S = await import("../shared/fiaon-konto-partner");
const K = await import("../server/lib/fiaon-global-konto-mail");
const { GLOBAL_FAHRPLAN } = await import("../shared/fiaon-global-mandat");

const WURZEL = path.resolve(import.meta.dirname ?? ".", "..");
const datei = (p: string) => readFileSync(path.join(WURZEL, p), "utf8");
let gut = 0; const rot: string[] = [];
function ok(bed: boolean, text: string, fund = ""): void { if (bed) { gut++; return; } rot.push(text); console.log(`  ROT   ${text}${fund ? `  →  ${String(fund).slice(0, 300)}` : ""}`); }
const abschnitt = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 70 - t.length))}`);

const TAETIGKEIT = "Performance marketing services for small and mid-sized companies in Europe and the US: planning, running and reporting digital advertising campaigns.";
const DATEN: [string, string][] = [
  ["Name der Gesellschaft", "MUSTER VENTURES LLC"],
  ["Rechtsform", "Limited Liability Company (LLC), Delaware"],
  ["Gegründet am", "24. November 2026 (US-Schreibweise 11/24/2026)"],
  ["Registernummer (File Number)", "1234567"],
  ["EIN", "12-3456789"],
  ["Anschrift der Gesellschaft", "8 The Green, Ste B, Dover, DE 19901, USA"],
  ["US-Telefonnummer", "+1 (305) 555-0142"],
];
const UNTERLAGEN = (a: "airwallex" | "mercury") => S.KONTO_PARTNER[a].unterlagen.map((u) => ({ titel: u.titel, zusatz: u.zusatz }));
const mail = (a: "airwallex" | "mercury", extra: Partial<Parameters<typeof K.kontoMailRendern>[0]> = {}) =>
  K.kontoMailRendern({ anbieter: a, anrede: "Lieber Herr Beispiel", firma: "MUSTER VENTURES LLC", daten: DATEN, taetigkeitEn: TAETIGKEIT, unterlagen: UNTERLAGEN(a), ...extra });

// ── A ───────────────────────────────────────────────────────────────────────
abschnitt("A  Feste Werte");
ok(S.AIRWALLEX_PARTNER_LINK === "https://partners.airwallex.com/fyhj2po6ysq8", "Airwallex-Link ist der Standard-Partnerlink (seit 22.12.2026)");
{ const m = mail("airwallex"); const quelle = datei("shared/fiaon-konto-partner.ts") + datei("server/lib/fiaon-global-konto-mail.ts");
  ok(!/partners\.airwallex\.com\/fiaon-us/.test(quelle), "der entfernte US-Link steht nirgends mehr");
  ok(!/50\.000 US-Dollar|gebührenfrei wechseln/i.test(m.html + m.text), "die Airwallex-Mail nennt die Wechsel-Aktion nicht mehr");
  ok(/„United States“/.test(m.text), "die Airwallex-Mail sagt, dass „United States“ zu wählen ist"); }
ok(S.MERCURY_PARTNER_LINK === "https://mercury.com/partner/fiaonglobal", "Mercury-Link fest abgelegt");
ok(S.KONTO_PARTNER.airwallex.art === "KONTO" && S.KONTO_PARTNER.mercury.art === "KREDITKARTE", "Airwallex = KONTO, Mercury = KREDITKARTE");
ok(S.KONTO_PARTNER.airwallex.knopf === "Konto eröffnen · Airwallex" && S.KONTO_PARTNER.mercury.knopf === "Kreditkarte beantragen · Mercury", "Knopftexte wie bestellt");
const schluessel = new Set(GLOBAL_FAHRPLAN.map((s) => s.schluessel));
ok(schluessel.has(S.KONTO_PARTNER.airwallex.station) && schluessel.has(S.KONTO_PARTNER.mercury.station), "Stationen konto / karte_1 gibt es im Fahrplan");
ok(S.KONTO_PARTNER.airwallex.station === "konto" && S.KONTO_PARTNER.mercury.station === "karte_1", "Airwallex → Station Konto, Mercury → Erste Firmenkarte");
ok(S.KONTO_MAIL_MERCURY_FREI === "konto_mail_mercury_frei" && !S.kontoFreigabeAn(undefined) && !S.kontoFreigabeAn("") && !S.kontoFreigabeAn("aus") && S.kontoFreigabeAn("an") && S.kontoFreigabeAn("true"), "Mercury-Freigabe: Vorgabe aus, nur ausdrückliches Ja");
ok(S.kontoAnbieter("Airwallex") === "airwallex" && S.kontoAnbieter("wise") === null && S.kontoAnbieter("") === null, "nur die zwei Anbieter");

// ── B ───────────────────────────────────────────────────────────────────────
abschnitt("B  Die Mail");
for (const a of ["airwallex", "mercury"] as const) {
  const m = mail(a);
  const P = S.KONTO_PARTNER[a];
  ok(S.offenlegungVorLink(m.html, a), `${a}: Offenlegung steht im HTML vor dem ersten Link`);
  ok(S.offenlegungVorLink(m.text, a), `${a}: Offenlegung steht im Textteil vor dem Link`);
  ok(m.html.includes(`href="${P.link}"`), `${a}: Knopf führt auf den Partner-Link`);
  ok(!S.fremdAnbieterErwaehnt(m.html, a) && !S.fremdAnbieterErwaehnt(m.text, a), `${a}: nennt den anderen Anbieter nicht (Airwallex 3.5)`);
  ok(!/<script\b/i.test(m.html), `${a}: kein <script>`);
  ok(Buffer.byteLength(m.html, "utf8") < 100 * 1024, `${a}: HTML unter 100 KB`, String(Buffer.byteLength(m.html, "utf8")));
  ok(!/\bbis zu\b/i.test(m.html + m.text), `${a}: kein „bis zu“`);
  ok(!/\b(du|dein|deine|dich|dir)\b/i.test(m.text), `${a}: Klient gesiezt (kein du/dein)`);
  ok(m.html.includes("Lieber Herr Beispiel,") && m.text.includes("Lieber Herr Beispiel,"), `${a}: Anrede aus der Akte`);
  ok(m.html.includes(P.art) && m.html.includes(`FIAON GLOBAL × ${P.name.toUpperCase()}`), `${a}: Marke ${P.art} in der Karte`);
  ok(m.html.includes("Herzliche Grüße") && m.html.includes("Mara Lindner") && m.html.includes("FIAON LTD"), `${a}: Signatur + Impressum-Zeile`);
  ok(!/zugesagt|garantiert|Finanzierung zugesagt|sicher genehmigt/i.test(m.html), `${a}: keine Zusage`);
  ok(m.html.startsWith("<!doctype html>") && m.html.includes("@media (max-width:540px)"), `${a}: ganzes Dokument mit Handy-Regeln`);
}
const aw = mail("airwallex"); const me = mail("mercury");
ok(aw.betreff === "MUSTER VENTURES LLC – Ihr US-Geschäftskonto ist bereit zur Eröffnung", "Airwallex-Betreff wörtlich", aw.betreff);
ok(me.betreff === "MUSTER VENTURES LLC – Ihre Firmenkreditkarte: jetzt beantragen", "Mercury-Betreff wörtlich", me.betreff);
ok(aw.html.includes(`${TAETIGKEIT.length} Zeichen – Airwallex verlangt mindestens 80.`) && !me.html.includes("verlangt mindestens 80"), "Zeichenzahl nur in der Airwallex-Mail");
ok(me.html.includes("Ihr Willkommensbonus.") && !aw.html.includes("Ihr Willkommensbonus."), "Willkommensbonus-Kasten nur bei Mercury");
ok(aw.html.includes("In 5 Schritten zum Konto") && me.html.includes("In 4 Schritten zur Karte"), "Zeitlinie: 5 Schritte Konto, 4 Schritte Karte");
// Negativ: Link vor der Offenlegung, fremder Anbieter
const vertauscht = `<a href="${S.AIRWALLEX_PARTNER_LINK}">x</a>${S.KONTO_PARTNER.airwallex.offenlegung}`;
ok(!S.offenlegungVorLink(vertauscht, "airwallex") && !S.offenlegungVorLink("kein Text", "airwallex"), "Regel 1 erkennt Link vor Offenlegung (und fehlende Offenlegung)");
ok(S.fremdAnbieterErwaehnt("… auch Mercury …", "airwallex") && S.fremdAnbieterErwaehnt("… AIRWALLEX …", "mercury"), "Regel 2 erkennt den fremden Anbieter in jeder Schreibweise");
// Maskierung
const boese = K.kontoMailRendern({ anbieter: "airwallex", anrede: `Lieber Herr <script>alert(1)</script>"x`, firma: `EVIL & <b>CO</b> LLC`, daten: [["EIN", `<img src=x onerror=alert(1)>`]], taetigkeitEn: `${TAETIGKEIT} <i>x</i>`, unterlagen: [{ titel: "<u>A</u>", zusatz: "PDF" }] });
ok(!/<script|<img|<b>CO|<i>x|<u>A/i.test(boese.html), "Kundendaten werden maskiert (kein eingeschleustes HTML)");
ok(boese.html.includes("EVIL &amp; &lt;b&gt;CO&lt;/b&gt; LLC") && boese.html.includes("&lt;script&gt;"), "Maskierung sichtbar als Text");
// Formate
ok(S.usDatum("2026-11-24") === "11/24/2026" && S.usDatum("2026-02-03") === "02/03/2026" && S.usDatum("x") === null && S.usDatum("2026-13-01") === null, "US-Datum MM/DD/YYYY");
ok(S.gruendungText("2026-11-24") === "24. November 2026 (US-Schreibweise 11/24/2026)", "Gründungstag wie im Entwurf", String(S.gruendungText("2026-11-24")));
ok(S.usTelefonText("+13055550142") === "+1 (305) 555-0142" && S.usTelefonText("305-555-0142") === "+1 (305) 555-0142" && S.usTelefonText("") === null, "US-Telefon +1 (305) 555-0142");
ok(S.usAnschriftText("8 The Green, Ste B\nDover, DE 19901") === "8 The Green, Ste B, Dover, DE 19901, USA" && S.usAnschriftText("1 Main St\nMiami, FL 33101\nUSA") === "1 Main St, Miami, FL 33101, USA", "Anschrift in einer Zeile mit „, USA“");
ok(K.kontoAnrede({ anrede: "Herr", nachname: "Beispiel" }) === "Lieber Herr Beispiel" && K.kontoAnrede({ anrede: "Frau", vorname: "Eva", nachname: "Muster" }) === "Liebe Frau Muster"
  && K.kontoAnrede({ vorname: "Alex", nachname: "Muster" }) === "Guten Tag Alex Muster" && K.kontoAnrede(null) === "Guten Tag", "Anrede Herr/Frau/neutral, immer Sie");
const felder = K.kontoFirmendaten({ name: "MUSTER VENTURES LLC", form: "LLC", bundesstaat: "DE", gegruendetAm: "2026-11-24" }, { aktenzeichen: "1234567", ein: "12-3456789", usAdresse: "8 The Green, Ste B\nDover, DE 19901", usTelefon: "+13055550142" });
ok(JSON.stringify(felder.map((f) => [f.titel, f.wert])) === JSON.stringify(DATEN), "Firmendaten aus Gesellschaft + gesellschaft_plus = Zeilen des Entwurfs", JSON.stringify(felder.map((f) => f.wert)));
const ohneAdresse = K.kontoFirmendaten({ name: "X LLC", bundesstaat: "WY", gegruendetAm: "2026-01-02" }, { ein: "12-3456789", agentAdresse: "30 N Gould St\nSheridan, WY 82801" });
ok(ohneAdresse.find((f) => f.titel === "Anschrift der Gesellschaft")?.hinweis?.includes("Registered Agent") === true, "ohne US-Geschäftsadresse: Agent-Adresse mit Hinweis");

// ── C ───────────────────────────────────────────────────────────────────────
abschnitt("C  Sperren vor dem Senden");
const ANH_VOLL = (a: "airwallex" | "mercury") => S.KONTO_PARTNER[a].unterlagen.map((u, i) => ({ art: u.art, titel: u.titel, zusatz: u.zusatz, pflicht: u.pflicht, dokumentId: i + 1, dateiname: `${u.art}.pdf`, groesse: 100_000, fehlt: null }));
const sperren = (a: "airwallex" | "mercury", over: Record<string, unknown> = {}) => {
  const m = mail(a);
  return K.kontoMailSperren({ anbieter: a, mercuryFrei: true, email: "kunde@beispiel.invalid", status: "gestartet", felder, anhaenge: ANH_VOLL(a), anhangBytes: 300_000, taetigkeitEn: TAETIGKEIT, html: m.html, text: m.text, ...over });
};
ok(sperren("airwallex").length === 0 && sperren("mercury").length === 0, "vollständige Akte: beide sendbar", JSON.stringify([sperren("airwallex"), sperren("mercury")]));
ok(sperren("mercury", { mercuryFrei: false }).some((x) => /wartet auf Freigabe durch Mercury/.test(x)), "Mercury ohne Freigabe gesperrt");
ok(!sperren("airwallex", { mercuryFrei: false }).length, "Airwallex hängt nicht an der Mercury-Freigabe");
ok(sperren("airwallex", { taetigkeitEn: "Marketing services for companies." }).some((x) => /Tätigkeitsbeschreibung zu kurz/.test(x)), "unter 80 Zeichen gesperrt");
ok(sperren("airwallex", { taetigkeitEn: "x".repeat(79) }).length > 0 && S.taetigkeitPruefen("a".repeat(79)).ok === false, "79 Zeichen reichen nicht");
ok(sperren("airwallex", { email: "" }).some((x) => /E-Mail-Adresse/.test(x)), "ohne E-Mail gesperrt");
ok(sperren("airwallex", { status: "storniert" }).some((x) => /storniert/.test(x)), "stornierter Auftrag gesperrt");
ok(sperren("airwallex", { felder: felder.map((f) => (f.titel === "EIN" ? { ...f, wert: null } : f)) }).some((x) => /„EIN“ fehlt/.test(x)), "fehlende EIN sperrt");
ok(sperren("airwallex", { anhaenge: ANH_VOLL("airwallex").map((x) => (x.art === "ein_brief" ? { ...x, dokumentId: null, fehlt: "nicht im Tresor" } : x)) }).some((x) => /EIN-Bestätigung/.test(x)), "fehlende EIN-Bestätigung sperrt");
ok(!sperren("airwallex", { anhaenge: ANH_VOLL("airwallex").map((x) => (x.art === "operating_agreement" ? { ...x, dokumentId: null, fehlt: "nicht im Tresor" } : x)) }).length, "Airwallex: Operating Agreement freiwillig");
ok(sperren("mercury", { anhaenge: ANH_VOLL("mercury").map((x) => (x.art === "operating_agreement" ? { ...x, dokumentId: null, fehlt: "nicht im Tresor" } : x)) }).some((x) => /Operating Agreement/.test(x)), "Mercury: Operating Agreement Pflicht");
ok(sperren("airwallex", { anhangBytes: 9 * 1024 * 1024 }).some((x) => /MB/.test(x)), "zu große Anhänge sperren (Brevo)");
ok(sperren("airwallex", { html: vertauscht }).some((x) => /Offenlegung/.test(x)), "HTML ohne Offenlegung vor dem Link sperrt");
ok(sperren("airwallex", { text: `${mail("airwallex").text}\nAuch Mercury …` }).some((x) => /anderen Anbieter/.test(x)), "fremder Anbieter im Text sperrt");
ok(sperren("airwallex", { html: `${mail("airwallex").html}<script></script>` }).some((x) => /Skript/.test(x)), "<script> sperrt");

// ── D ───────────────────────────────────────────────────────────────────────
abschnitt("D  Anhänge");
for (const art of ["reisepass", "personalausweis", "adressnachweis", "einkommensnachweis", "kontoauszug", "itin_bescheid", "vollmacht", "sonstiges", ""]) ok(!S.kontoAnhangErlaubt(art), `nie im Anhang: „${art}“`);
for (const art of ["gruendungsurkunde", "ein_brief", "operating_agreement"]) ok(S.kontoAnhangErlaubt(art), `erlaubt: ${art}`);
const kopf = (o: Record<string, unknown>) => ({ id: 1, art: "x", dateiname: "x.pdf", mime: "application/pdf", groesse: 1000, von: "fiaon", pflichtKey: null, gefordert: false, vonId: null, unterschriebenAm: null, am: "2026-12-01T10:00:00.000Z", ...o }) as any;
const doks = [
  kopf({ id: 1, art: "reisepass", mime: "application/pdf" }),
  kopf({ id: 2, art: "gruendungsurkunde", am: "2026-11-25T10:00:00.000Z" }),
  kopf({ id: 3, art: "gruendungsurkunde", am: "2026-11-26T10:00:00.000Z" }),
  kopf({ id: 4, art: "ein_brief", mime: "image/png" }),
  kopf({ id: 5, art: "ein_brief" }),
  kopf({ id: 6, art: "operating_agreement", pflichtKey: "us_operating_agreement", gefordert: true, unterschriebenAm: "2026-12-02T10:00:00.000Z" }),
  kopf({ id: 7, art: "operating_agreement", von: "kunde", vonId: 6, unterschriebenAm: "2026-12-02T10:00:00.000Z", am: "2026-12-02T10:00:00.000Z" }),
];
const wahl = K.kontoAnhaengeWaehlen(S.KONTO_PARTNER.mercury.unterlagen, doks);
ok(JSON.stringify(wahl.map((w) => w.dokumentId)) === JSON.stringify([3, 5, 7]), "jüngstes PDF je Art, OA = unterschriebene Fassung, nie Reisepass/PNG", JSON.stringify(wahl.map((w) => w.dokumentId)));
const nurOriginal = K.kontoAnhaengeWaehlen(S.KONTO_PARTNER.mercury.unterlagen, doks.filter((d) => d.id !== 7));
ok(nurOriginal[2].dokumentId === null && /zur Unterschrift/.test(String(nurOriginal[2].fehlt)), "nur die Fassung zur Unterschrift → fehlt (nie unsigniert an die Bank)");
const nurAusweis = K.kontoAnhaengeWaehlen(S.KONTO_PARTNER.airwallex.unterlagen, [kopf({ id: 9, art: "reisepass" }), kopf({ id: 10, art: "personalausweis" })]);
ok(nurAusweis.every((w) => w.dokumentId === null), "liegt nur ein Ausweis da, hängt nichts an");
ok(K.kontoAnhangName("MÜLLER & SÖHNE LLC", "ein_brief") === "MUELLER_SOEHNE_LLC_EIN_Confirmation_IRS.pdf", "Dateiname der Anlage ASCII", K.kontoAnhangName("MÜLLER & SÖHNE LLC", "ein_brief"));

// ── E ───────────────────────────────────────────────────────────────────────
abschnitt("E  Die englische Tätigkeit (KI, sonst Vorlage)");
const firmen = ["MUSTER VENTURES LLC", "A LLC", "", "MÜLLER CONSULTING LLC", "GLOBAL INVEST CAPITAL LLC", "X".repeat(140), "BEST CREDIT FUNDING LLC", "123456789 LLC", "Café Ünïcode LLC"];
const saetze = [null, "", "Wir beraten mittelständische Unternehmen.", "Online-Marketing und Werbung für Ärzte", "Handel mit Autoteilen", "Finanzierung und Kredite für Immobilien", "Softwareentwicklung (SaaS)", "Wir machen alles Mögliche"];
let vorlagenGut = 0, vorlagenAlle = 0, kuerzeste = 999;
for (const f of firmen) for (const s of saetze) for (const st of [null, "Delaware", "Wyoming"]) {
  vorlagenAlle++;
  const v = S.taetigkeitVorlage({ firma: f, taetigkeitDe: s, bundesstaatName: st });
  const u = S.taetigkeitPruefen(v, { firma: f });
  kuerzeste = Math.min(kuerzeste, v.length);
  if (u.ok && v.length >= 80 && v.length <= 300 && /^[\x20-\x7e]+$/.test(v)) vorlagenGut++; else console.log(`     Vorlage ungültig: ${v} (${u.fehler})`);
}
ok(vorlagenGut === vorlagenAlle, `Vorlage immer gültig und ≥ 80 Zeichen (${vorlagenAlle} Fälle, kürzeste ${kuerzeste})`);
ok(/marketing and advertising/.test(S.taetigkeitVorlage({ firma: "M LLC", taetigkeitDe: "Online-Marketing für Ärzte" })) && /business consulting/.test(S.taetigkeitVorlage({ firma: "M LLC", taetigkeitDe: "Finanzierung und Kredite" })), "Vorlage nimmt das Stichwort; Finanzwörter → business consulting");
ok(!/services services/.test(S.taetigkeitVorlage({ firma: "M LLC", taetigkeitDe: "Immobilien" })), "Vorlage ohne doppeltes „services“");
ok(!sperren("airwallex", { firma: "123456789 LLC", taetigkeitEn: S.taetigkeitVorlage({ firma: "123456789 LLC", taetigkeitDe: "" }) }).length, "Vorlage mit Ziffern-Firmennamen ist auch beim Senden gültig (kein Hängenbleiben)");
ok(/^The company /.test(S.taetigkeitVorlage({ firma: "GLOBAL INVEST LLC", taetigkeitDe: "" })), "Firmenname mit Finanzwort wird nie verstümmelt — „The company“");

const E = { firma: "MUSTER VENTURES LLC", bundesstaatName: "Delaware", taetigkeitDe: "Wir machen Online-Marketing für kleine Firmen.", personNamen: ["Max", "Beispiel"] };
const ruf = (antwort: string | Error, pausiert: boolean | Error = false) => {
  let aufrufe = 0;
  const deps = {
    pausiert: async () => { if (pausiert instanceof Error) throw pausiert; return pausiert; },
    ki: async () => { aufrufe++; if (antwort instanceof Error) throw antwort; return antwort; },
  };
  return { deps, aufrufe: () => aufrufe };
};
const GUT = "MUSTER VENTURES LLC provides online marketing services, including campaign planning and reporting, to small businesses in Europe and the United States.";
{
  const r = ruf(GUT, true); const e = await K.taetigkeitEnBauen(E, r.deps);
  ok(r.aufrufe() === 0 && e.quelle === "vorlage" && e.text.length >= 80, "KI-Pause: kein Aufruf, Vorlage ≥ 80", JSON.stringify(e));
}
{
  const r = ruf(GUT, new Error("DB weg")); const e = await K.taetigkeitEnBauen(E, r.deps);
  ok(r.aufrufe() === 0 && e.quelle === "vorlage", "Pause nicht lesbar → wie Pause (kein Aufruf)");
}
{
  const r = ruf(GUT); const e = await K.taetigkeitEnBauen(E, r.deps);
  ok(r.aufrufe() === 1 && e.quelle === "ki" && e.text === GUT, "guter KI-Satz wird genommen", JSON.stringify(e));
}
{
  const r = ruf(`  „${GUT.replace("including", "including\u00a0")}“ `); const e = await K.taetigkeitEnBauen(E, r.deps);
  ok(e.quelle === "ki" && /^[\x20-\x7e]+$/.test(e.text) && !/^["„]/.test(e.text), "typografische Zeichen und Anführungen werden geglättet", e.text);
}
const schlecht: [string, string][] = [
  ["zu kurz", "Marketing services for small firms."],
  ["zu lang", `${GUT} ${GUT} ${GUT}`],
  ["Kredit", "MUSTER VENTURES LLC provides marketing services and helps small businesses obtain credit lines in Europe and the United States."],
  ["Finanzierung", "MUSTER VENTURES LLC provides marketing services and financing advice to small businesses in Europe and the United States today."],
  ["Zusage", "MUSTER VENTURES LLC provides marketing services to small businesses in Europe and the United States and guarantees results."],
  ["Superlativ", "MUSTER VENTURES LLC is the leading provider of marketing services to small businesses in Europe and the United States."],
  ["Umlaut", "MUSTER VENTURES LLC provides marketing services für small businesses in Europe and the United States, planning campaigns."],
  ["Person", "Max Beispiel runs MUSTER VENTURES LLC, which provides marketing services to small businesses in Europe and the United States."],
  ["E-Mail", "MUSTER VENTURES LLC provides marketing services to small businesses in Europe and the US. Contact info@beispiel.invalid today."],
  ["Nummer", "MUSTER VENTURES LLC (EIN 123456789) provides marketing services to small businesses in Europe and the United States."],
  ["leer", ""],
];
for (const [was, antwort] of schlecht) {
  const r = ruf(antwort); const e = await K.taetigkeitEnBauen(E, r.deps);
  ok(e.quelle === "vorlage" && S.taetigkeitPruefen(e.text).ok && e.text.length >= 80, `KI-Satz „${was}“ → Vorlage`, JSON.stringify(e));
}
{
  const r = ruf(new Error("KI pausiert (kasse)")); const e = await K.taetigkeitEnBauen(E, r.deps);
  ok(r.aufrufe() === 1 && e.quelle === "vorlage" && /nicht erreichbar/.test(String(e.grund)), "KI wirft (Kasse/Störung) → Vorlage");
}
ok(S.taetigkeitPruefen("GLOBAL INVEST LLC provides business consulting services to small and mid-sized companies in Europe and the United States.", { firma: "GLOBAL INVEST LLC" }).ok, "Finanzwort im Firmennamen zählt nicht als Finanzwort");
ok(/credit/i.test(K.TAETIGKEIT_SYSTEM) && /ASCII/.test(K.TAETIGKEIT_SYSTEM) && /110 to 220/.test(K.TAETIGKEIT_SYSTEM), "Anweisung an die KI: 110–220 Zeichen, ASCII, keine Kreditwörter");
ok(!/Max|Beispiel|@/.test(K.taetigkeitAnfrage(E)), "an die KI geht keine Person (nur Firma, Bundesstaat, Satz)", K.taetigkeitAnfrage(E));

// ── F ───────────────────────────────────────────────────────────────────────
abschnitt("F  Quelltext: Routen, KI-Weg, Oberfläche, Rundgänge");
const lib = datei("server/lib/fiaon-global-konto-mail.ts");
ok(/openaiFetch\("konto-mail", "\/chat\/completions"/.test(lib) && !/api\.openai\.com|api\.anthropic\.com/.test(lib), "KI nur über openaiFetch (KI-Pause, KI-Kasse, Weiche)");
ok(/kiPausiert\(\)/.test(lib), "vor dem Aufruf wird die KI-Pause gelesen");
ok(/nutzungMerken\(\{ dienst: "konto-mail"/.test(lib), "Verbrauch geht ins KI-Protokoll (die KI-Kasse zählt mit)");
ok(/globalGesellschaftPlusSetzen\(l\.ref, \{ plus: \{ taetigkeitEn: erg\.text, taetigkeitEnQuelle: erg\.quelle, taetigkeitEnAm: am \} \}/.test(lib), "gespeichert über den bestehenden Weg der Gesellschaftsdaten");
ok(/sichtbar: false/.test(lib.slice(lib.indexOf("await verlaufSchreiben(ref, {"))) && /KONTO_MAIL_KOPIE/.test(lib), "Verlauf intern, Florentine in Kopie");
ok(/offen \? \{ status: "in_arbeit" \} : \{\}/.test(lib), "Station nur von „offen“ auf „In Arbeit“");
const chef = datei("server/routes/fiaon-chef-global.ts");
ok(/router\.get\("\/chef\/global\/mandate\/:ref\/konto-mail", requireChef\("leitung"\)/.test(chef) && /router\.get\("\/chef\/global\/mandate\/:ref\/konto-mail\/:anbieter", requireChef\("leitung"\)/.test(chef)
  && /router\.post\("\/chef\/global\/mandate\/:ref\/konto-mail\/:anbieter", requireChef\("leitung"\)/.test(chef), "Chefbüro: Status, Vorschau, Senden (leitung)");
ok(/router\.post\("\/chef\/global\/konto-mail\/mercury-frei", requireChef\("inhaber"\)/.test(chef), "Mercury-Freigabe nur der Inhaber");
const office = datei("server/routes/fiaon-global-bereich.ts");
ok(/office\(req, res, false, "konto-mail"\)/.test(office) && /aktion\("konto-mail"/.test(office), "Office: dieselbe Wand wie die übrigen Handgriffe (Aktion „konto-mail“)");
ok(!/"konto-mail"/.test(datei("server/lib/fiaon-global-bereich-regeln.ts").slice(datei("server/lib/fiaon-global-bereich-regeln.ts").indexOf("export const BACKOFFICE_AKTIONEN"), datei("server/lib/fiaon-global-bereich-regeln.ts").indexOf("export function globalBackofficeDarf"))), "Back Office darf keine Konto-Mail (nicht in BACKOFFICE_AKTIONEN)");
ok(/nurLesen: !!req\.agent\?\.ansicht/.test(office), "Office-Ansicht schreibt nichts (Vorschau nur lesend)");
const ui = datei("client/src/components/global/KontoKnoepfe.tsx");
ok(!/<textarea|<input/.test(ui), "kein Eingabefeld — die Tätigkeit tippt niemand (Justin 19.12. 17:05)");
ok(/sandbox=""/.test(ui) && /srcDoc=\{v\.html\}/.test(ui), "Vorschau im abgeschotteten iframe (srcdoc, sandbox)");
ok(/disabled=\{!v\.sendbar/.test(ui) && /Ja, jetzt senden/.test(ui), "Senden nur wenn sendbar, mit Rückfrage");
ok(/wartet auf Freigabe durch Mercury/.test(ui), "Mercury-Knopf sagt, worauf er wartet");
ok(/import KontoKnoepfe/.test(datei("client/src/components/admin/ChefGlobalKunden.tsx")) && /data-cgn="konto-knoepfe"/.test(datei("client/src/components/admin/ChefGlobalKunden.tsx")), "im Chefbüro eingebaut");
ok(/import KontoKnoepfe/.test(datei("client/src/pages/agent/global-akte.tsx")) && /!akte\.eingeschraenkt && <KontoKnoepfe/.test(datei("client/src/pages/agent/global-akte.tsx")), "im Office eingebaut (nicht in der beschränkten Sicht)");
const brevo = datei("server/lib/fiaon-brevo.ts");
ok(/\.\.\.\(mail\.kopie\?\.length \? \{ cc:/.test(brevo), "Brevo: Kopie nur, wenn verlangt (jede andere Mail bleibt Byte für Byte)");
const rg = datei("client/src/pages/agent/rundgaenge.ts");
ok(/ziel: "\[data-cgn='konto-knoepfe'\]"/.test(rg) && /Konto eröffnen und Kreditkarte beantragen: zwei Knöpfe/.test(rg), "Rundgänge Chefbüro und Office mitgezogen");
ok(!/\bSie (können|müssen|sehen|finden)\b/.test(rg.slice(rg.indexOf("E-606"), rg.indexOf("E-606") + 4000)), "Rundgang duzt das Team");

console.log(`\n${rot.length ? "ROT" : "GRÜN"}: ${gut} ok, ${rot.length} rot`);
if (rot.length) process.exit(1);
