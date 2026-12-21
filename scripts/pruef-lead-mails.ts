// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-476 Scheibe 4 (05.11.2026): LEAD-MAILS AUS EINEM GUSS — Willkommen sofort aus js@, Nachfass N1–N3 im selben
// Faden, Antworten in js@ landen richtig, Bestätigung/Erinnerungen im Business-Rahmen „FIAON Global“, Privatkunden-Weiche.
//
//   A  REIN (immer, ohne Datenbank, ohne Netz):
//      Seine Antworten für den Kunden (Sie-Form, ohne Betrag, deutsch + britisch) · W für JEDE Antwort-Kombination beider
//      Meta-Formulare (Kapital 4×4×4, US 5×4×5) in beiden Sprachen durch die Wand (Platzhalter-Wache, Wortwand, Global-Regeln,
//      kein Bank-Satz, keine Zahl, kein „Geschenk“, kein Partnername, Sie-Form) · Website/Nachtrag/Bestandskunde/Österreich/
//      ohne Link · wer anruft (Wochentag, nie „morgen“) · N1/N2/N3 · Platzhalter-Wache · Stopp-Tabelle · Mail-Budget ·
//      Werktage/Feiertage/Fälligkeit/Sendefenster · „keine Mails“ (eindeutig, nie ein Halbsatz) · Wunschzeit · Privat-Weiche ·
//      die Matrix „Mail – Auslöser – Absender – Stopp“ gegen den Motor · global_termin (de + en) · Vortag-Absatz · die
//      Datenzeilen-Regel des Motors · Info-Mail-Fassungen · HTML/Text im Gmail-Stil · Quelltext-Wände.
//      E-556 (08.12.2026): A17 prüft die neue Info-Mail (ein Produkt, Länder, Gesprächsperson; vorher die Paket-Info-Mail),
//      A22 Justins eigene Fassung von W und N1–N3 ohne Festpreis, Paket, „no obligation“ und „kostenlos“.
//      E-556 Runde 2 (08.12.2026): A23 Länder in W und N (Österreich und unbekannt ohne Konto, Kapital, Bank, Partner-Satz, Preis-
//      Wort; Schweiz und ein anderes Land ohne Konto und Bank-Wort; Deutschland byte-gleich), kein alter Paketname in W (A3),
//      „kostenfrei“ nur einmal (A2, A21, A22), das Land im Info-Mail-Urteil (A23 Quelltext, B10).
//      E-556 Runde 3 (09.12.2026): A17 streng (T2-10: Österreich/unbekannt ohne „So arbeiten wir“, anderes Land nur S10) und mit der
//      Fassung für ein anderes Land (K2-5); A24 die AT-Kalt-Sperre der Info-Mail (K2-1), das andere Land und die Termin-Mails nach
//      dem Land (T2-8: Terminbestätigung, Bestätigung nach dem Verschieben, Mail am Vortag, Gründer-Termin — Deutschland byte-gleich).
//   B  LOKALE DATENBANK — eine WEGWERF-KOPIE (DATABASE_URL auf 127.0.0.1:54329/fiaon_pruefstand…), Gmail und die Meldungen an
//      Justin über Attrappen: Schalter AUS → nichts · Einschalten = Zählbeginn, Altbestand still · W nach der Ruhe genau
//      einmal (Link, Unterschrift, Fuß, Protokoll versandweg google, Cockpit, N1-Fälligkeit) · zweiter Eingang derselben
//      Adresse · Handmail · Buchung in der Ruhezeit (Bestätigung mit SEINEN Sätzen) · unklarer Versand → Gesendet-Abgleich,
//      kein zweiter Versand · Postfach gestört → kein Versuch verbraucht · N1 im Faden (Schalter, Fälligkeit, Budget) ·
//      Antwort → Stopp + Auftrag mit Wunschzeit + Meldung · „keine Mails“ · Rückläufer · Justin schreibt selbst · Privat-Weg
//      (Beschwerde → Leitung, Privatkunde → Betreuer, Bestandskunde → eigene Fassung) · Info-Mail-Urteil · Dossier-Satz ·
//      wer anruft (mit Abwesenheits-Stand) · die Läufe lead_post/lead_nachfass · „nicht erreicht“ mit persönlichem Link ·
//      Vorschau · das Entwurf-Skript (--lokal) ändert nichts.
//
//   env -i HOME="$HOME" PATH="$PATH" TZ=Europe/Berlin CRONS=aus node_modules/.bin/tsx scripts/pruef-lead-mails.ts   (nur A)
//   createdb -h 127.0.0.1 -p 54329 -U fiaon -T fiaon_pruefstand fiaon_pruefstand_lm4; dann mit
//     DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_lm4?sslmode=require'   (A + B), danach dropdb.
//
// Verschickt nichts: Schlüssel in der Umgebung → Abbruch; Lead-Mails über die Gmail-Attrappe, Mails an Justin über die
// Meldungs-Attrappe, Kundenmails des Motors ohne Brevo-Schlüssel (Protokoll „fehlgeschlagen“). Repo öffentlich: nur erfundene
// Menschen (*.example, Nullnummern).
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { randomBytes, createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
const URL_DB = String(process.env.DATABASE_URL);
const LOKAL_DB = /@(127\.0\.0\.1|localhost):54329\/fiaon_pruefstand[A-Za-z0-9_]*(\?|$)/.test(URL_DB);
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "WHATSAPP_TOKEN", "META_APP_SECRET", "META_SYSTEM_TOKEN", "DATABASE_URL_EXTERN", "OPENREGISTER_API_KEY", "GMAIL_SERVICE_ACCOUNT_JSON", "GOOGLE_SA_KEY"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft nur ohne Schlüssel und nur gegen eine lokale Datenbank.`); process.exit(3); }
}
if (String(process.env.CRONS ?? "").toLowerCase() !== "aus") { console.error("ABBRUCH: bitte mit CRONS=aus starten."); process.exit(3); }

let geprueft = 0, fehler = 0;
const ok = (b: unknown, t: string) => { geprueft++; if (!b) { fehler++; console.log(`  ✗ ${t}`); } };
const gleich = (ist: unknown, soll: unknown, t: string) => ok(ist === soll, `${t} — ist: ${JSON.stringify(ist)}, soll: ${JSON.stringify(soll)}`);
const abschnitt = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 70 - t.length))}`);
const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (p: string) => readFileSync(join(WURZEL, p), "utf8");
const BANK_SATZ = /entscheidet das jeweilige Institut|Institut entscheidet|Bank entscheidet|die Bank entscheidet|institution decides|bank decides/i;
// Viele Fälle, eine Zeile je Regel: sammeln, dann auswerten.
const sammel = new Map<string, string[]>();
const pruefe = (b: unknown, regel: string, fall: string) => { if (!sammel.has(regel)) sammel.set(regel, []); if (!b) sammel.get(regel)!.push(fall); };
const sammelAus = (n: number) => {
  sammel.forEach((faelle, regel) => ok(faelle.length === 0, `${regel} (${n} Fassungen)${faelle.length ? ` — ${faelle.length}× z. B. ${faelle.slice(0, 3).join(" | ")}` : ""}`));
  sammel.clear();
};
const jsonLesen = (v: unknown): any => { let o: any = v; for (let i = 0; i < 2 && typeof o === "string"; i++) { try { o = JSON.parse(o); } catch { break; } } return o; };

const T = await import("../shared/fiaon-global-lead-texte");
const GL = await import("../shared/fiaon-global-lead");
const LP = await import("../server/lib/fiaon-global-lead-post");
const { mailRendern, absenderFuer, antwortAnFuer } = await import("../server/mail/motor");
const { MAKE_EVENT_REGISTRY } = await import("../server/make-events-registry");
const { wandPruefen } = await import("../shared/fiaon-wortverbote");
const { radarBankVorbehalt } = await import("../shared/fiaon-radar");
const { globalInfoMail } = await import("../shared/fiaon-global-vertrieb");
const { GLOBAL_PAKETE, GLOBAL_GELD_ZURUECK, globalPreisText } = await import("../shared/fiaon-global");
const { FIAON_FIRMA } = await import("../shared/fiaon-firma");
// E-556 Runde 2: die festen Sätze der Länder-Fassungen (POSITIONIERUNG-AT, KONTO-CH).
const GS = await import("../shared/fiaon-global-saetze");
const { istFeiertag } = await import("../shared/fiaon-feiertage");

type Antwort = { schluessel: string | null; frage: string; antwort: string; code: string | null };
const A = (code: string): Antwort => ({ schluessel: code.replace(/_\d+$/, ""), frage: `${code}?`, antwort: code, code });
const LINK = { url: "https://fiaon.com/g/AbCdEfGh23", anzeige: "fiaon.com/g/AbCdEfGh23", bis: new Date("2026-12-05T10:00:00Z") };
const JETZT = new Date("2026-11-05T14:00:00Z"); // Donnerstag, 15:00 Uhr Berlin
const RUF = { kollege: "Daniel Beispiel", weiblich: false, art: "heute" as const };
const W = (over: Record<string, unknown> = {}) => T.willkommenText({
  sprache: "de", name: "Max Mustermann", kanal: "meta", antworten: [], mitNachricht: false, paketName: null, oesterreich: false,
  bestandskunde: false, link: LINK, eingangAm: new Date(JETZT.getTime() - 12 * 60_000), jetzt: JETZT, ruf: RUF, ...over,
} as any);
const klar = (m: any) => T.leadMailKlartext(m);
const LEAD_BETREFF_W = (sprache: "de" | "en") => T.LEAD_BETREFF[sprache];

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("A1 Seine Antworten für den Kunden — Sie-Form, ohne Betrag (deutsch + britisch)");
{
  const de = Object.keys(GL.KUNDEN_SATZ).sort(), en = Object.keys(T.KUNDEN_SATZ_EN).sort();
  gleich(en.join(","), de.join(","), "dieselben Options-Schlüssel deutsch und englisch");
  for (const k of de) {
    const sd = GL.KUNDEN_SATZ[k], se = T.KUNDEN_SATZ_EN[k] ?? "";
    pruefe(!/\d|\$|€/.test(sd + se), "kein Betrag, keine Ziffer", k);
    pruefe(!/\b(ich|mein\w*|noch offen)\b/i.test(sd), "deutsch ohne „ich/mein/noch offen“ (kein Formular-Echo)", k);
    pruefe(!/\b(du|dich|dir|dein\w*)\b/i.test(sd), "deutsch siezt", k);
    pruefe(!/\b(my|still open)\b/i.test(se), "englisch ohne „my/still open“", k);
    pruefe(!sd === !se, "leer genau dann, wenn auch die andere Sprache leer ist", k);
  }
  sammelAus(de.length);
  const a = ["vorhaben_3", "kapitalrahmen_ziel_2", "wann_starten_1"].map(A);
  gleich(T.kundenSatzFuer(a, "de"), "Sie möchten beides: den Weg zum Kapital und ein Geschäft in den USA. Ihr Ziel für den Kapitalrahmen liegt mir vor. Sie möchten so bald wie möglich starten.", "kundenSatzFuer: Justins Stimme");
  ok(T.kundenSatzFuer(a, "de", "wir").includes("liegt uns vor") && T.kundenSatzFuer(a, "en", "wir").includes("We have your target"), "Rahmen-Stimme „wir“ (Bestätigung)");
  gleich(T.angabenSatz(a, "de"), "Ihre Angaben aus dem Formular liegen uns vor. Sie möchten so bald wie möglich beides angehen: den Weg zum Kapital und ein Geschäft in den USA.", "angabenSatz: EIN Satz aus Vorhaben × Start — ohne Rahmen, ohne Klammer, ohne Betrag (Gutachten Lead-Sicht, Mangel 4)");
  ok(T.angabenSatz(a, "en").startsWith("We have the details from your form. You would like to pursue both as soon as possible"), "angabenSatz britisch");
  ok(!T.angabenSatz(["wofuer_2", "wann_gruenden_1", "rolle_2"].map(A), "de").includes("Geschäftsführung"), "angabenSatz: die Rolle steht nie im Kundentext");
  gleich(T.angabenSatz([], "de"), "", "ohne Antworten: leer (der Absatz entfällt)");
  gleich(T.angabenSatz([A("kapitalrahmen_ziel_2")], "de"), "Ihre Angaben aus dem Formular liegen uns vor.", "nur der Rahmen: nur der Einleitungssatz");
  gleich(T.angabenSatz([A("kapitalrahmen_ziel_4")], "de"), "", "Rahmen „weiß nicht“: leer");
  gleich(T.angabenSatz([{ schluessel: null, frage: "Was planen Sie?", antwort: "250.000 $ Kredit", code: null }], "de"), "", "Freitext ohne Code: nie ein Echo");
}

abschnitt("A2 W Willkommen — jede Antwort-Kombination beider Meta-Formulare, deutsch und britisch, durch die Wand");
{
  const reihe = (p: string, n: number) => Array.from({ length: n }, (_, i) => `${p}_${i + 1}`);
  const kombis = (f: string[][]) => f[0].flatMap((x) => f[1].flatMap((y) => f[2].map((z) => [x, y, z])));
  const formulare: [string, string[][]][] = [
    ["Kapital", kombis([reihe("vorhaben", 4), reihe("kapitalrahmen_ziel", 4), reihe("wann_starten", 4)])],
    ["US", kombis([reihe("wofuer", 5), reihe("wann_gruenden", 4), reihe("rolle", 5)])],
  ];
  let n = 0;
  for (const [form, liste] of formulare) {
    for (const codes of liste) for (const sprache of ["de", "en"] as const) {
      n++;
      const antworten = codes.map(A);
      const m = W({ sprache, antworten });
      const fall = `${form} ${codes.join("+")} ${sprache}`;
      const funde = await LP.leadMailPruefen(m);
      pruefe(funde.length === 0, "Wand: kein Fund", `${fall}: ${funde.join("; ")}`);
      const k = klar(m);
      const seine = String((m.bloecke[1] as any).text ?? "");
      pruefe(k.includes(LINK.url), "der persönliche Link steht drin", fall);
      pruefe(sprache === "de" ? k.startsWith("Guten Tag Max Mustermann,") : k.startsWith("Dear Max Mustermann,"), "Anrede", fall);
      pruefe(sprache === "de" ? k.includes("Ihre Angaben sind bei mir angekommen.") : k.includes("Your details have reached me."), "„angekommen“, nie „gelesen“ (Gutachten 1, Mangel 16)", fall);
      pruefe(!/gelesen/i.test(k), "kein „gelesen“", fall);
      pruefe(!/\d/.test(seine), "seine Angaben ohne Ziffer (kein Betrag)", fall);
      const vs = T.vorhabenSatz(antworten, sprache);
      pruefe(!vs.satz || seine.includes(vs.satz), "sein Vorhaben steht als EIN Satz drin (Gutachten Lead-Sicht, Mangel 4)", fall);
      pruefe(!/liegt mir vor|I have your target|Geschäftsführung|managing director|eigenes Unternehmen|own a business/i.test(k), "kein „liegt mir vor“, kein Rahmen-Satz, keine Rolle im Kundentext", fall);
      pruefe(!/(Sie möchten[^.]*\.)\s*Sie möchten/.test(seine) && !/(You would like[^.]*\.)\s*You would like/.test(seine), "nie zwei „Sie möchten“-Sätze hintereinander", fall);
      const woerter = (seine.toLowerCase().match(/[a-zäöüß]{5,}/g) ?? []);
      pruefe(woerter.length === new Set(woerter).size, "im Vorhaben-Absatz kein Wort doppelt (kein „starten … bald starten“)", fall);
      pruefe((k.match(/[–—]/g) ?? []).length <= 1, "höchstens ein Gedankenstrich je Mail (Gutachten Lead-Sicht, Mangel 19)", fall);
      pruefe(!/genau dann|at exactly that time/i.test(k), "keine Zusage „wir rufen Sie genau dann an“ (Gutachten Lead-Sicht, Mangel 2)", fall);
      const kap = sprache === "de" ? "Erst die US-Gesellschaft, dann der Weg zum Kapital" : "First the US company, then the route to capital";
      pruefe(k.includes(kap) === T.willKapital(antworten), "Kapital-Satz genau dann, wenn er den Weg zum Kapital will", fall);
      pruefe(k.toLowerCase().includes(sprache === "de" ? "wir kümmern uns um alles bis zur unterschrift bei der bank." : "we take care of everything right through to the signature at the bank."), "Justins Satz statt „von Anfang bis Ende“ (Gutachten 1, Mangel 8)", fall);
      // E-556 Runde 2 (08.12.2026): vorher stand bei Start 3/4 „Das erste Gespräch ist kostenfrei.“ UND „Im kostenfreien Gespräch …“ →
      // nachher entfällt der Folgesatz 3/4 (Justins Gesprächs-Satz sagt es schon); die anderen Folgesätze stehen wie bisher am Ende.
      const frei34 = vs.folge === "Das erste Gespräch ist kostenfrei." || vs.folge === "The initial call is free of charge.";
      pruefe(frei34 ? !seine.includes(vs.folge) : (!vs.folge || seine.endsWith(vs.folge)), "der Folgesatz zum Start passt zu seiner Antwort (wiederholt den Start nicht; 3/4 entfällt, weil der Gesprächs-Satz schon „kostenfrei“ sagt)", fall);
      pruefe((k.match(sprache === "de" ? /kostenfrei/g : /\bfree\b/g) ?? []).length === 1, "„kostenfrei“ / “free” genau einmal (E-556 Runde 2)", fall);
      pruefe(k.includes(sprache === "de" ? "Steuerberatern und Unternehmensberatern" : "tax advisers and business consultants"), "Partner-Satz (Deutschland/Schweiz)", fall);
      pruefe(m.betreff === T.LEAD_BETREFF[sprache] && m.fussSatz === T.LEAD_FUSS_SATZ[sprache] && m.gruss === T.LEAD_GRUSS[sprache], "Betreff, Abmelde-Satz, Gruß", fall);
      pruefe(sprache === "de" ? k.includes("auf Deutsch") : !k.includes("auf Deutsch") && k.includes("by phone"), "Gesprächssprache", fall);
    }
  }
  sammelAus(n);
}

abschnitt("A3 W-Fassungen: Website, Nachtrag, Bestandskunde, Österreich, ohne persönlichen Link, britisch");
{
  const faelle: [string, any][] = [];
  const web = W({ kanal: "website" });
  faelle.push(["Website", web]);
  ok(klar(web).includes("Sie möchten wissen, wie FIAON Global für Sie funktioniert.") && !klar(web).includes("Erst die US-Gesellschaft"), "Website ohne Nachricht: neutraler Satz, keine Liste, kein Kapital-Satz");
  const webN = W({ kanal: "website", mitNachricht: true });
  faelle.push(["Website mit Nachricht", webN]);
  ok(klar(webN).includes("Sie haben uns kurz beschrieben, worum es Ihnen geht. Genau darauf gehe ich im Gespräch ein."), "Website mit Nachricht: nie zitiert, nur „Sie haben uns kurz beschrieben“");
  const webP = W({ kanal: "website", paketName: "FIAON Global Struktur (2.499 €)" });
  faelle.push(["Website mit Paket", webP]);
  // E-556 Runde 2 (08.12.2026): vorher „Sie interessieren sich für FIAON Global Struktur.“ (alter Paketname, seit E-509 nicht mehr im
  // Verkauf) → nachher wie ohne Paketwunsch: der neutrale Satz, mit Nachricht „Sie haben uns kurz beschrieben …“.
  ok(JSON.stringify(webP) === JSON.stringify(web) && !/interessieren sich für|interested in|Struktur|2\.499|€/.test(klar(webP)), "Paketwunsch: kein alter Paketname mehr — byte-gleich wie ohne Paketwunsch (neutraler Satz)");
  ok(JSON.stringify(W({ kanal: "website", paketName: "FIAON Global Struktur (2.499 €)", mitNachricht: true })) === JSON.stringify(webN), "Paketwunsch mit Nachricht: byte-gleich wie ohne Paketwunsch („Sie haben uns kurz beschrieben …“)");
  ok(JSON.stringify(W({ sprache: "en", kanal: "website", paketName: "FIAON Global Struktur" })) === JSON.stringify(W({ sprache: "en", kanal: "website" })), "Paketwunsch britisch: kein “You are interested in …” mehr");
  const echo = W({ antworten: [{ schluessel: "x", frage: "Wie viel Kapital?", antwort: "250.000 $", code: null }] });
  faelle.push(["Meta ohne bekannte Option", echo]);
  ok(!klar(echo).includes("250.000") && klar(echo).includes("Sie möchten wissen, wie FIAON Global für Sie funktioniert."), "Meta-Antwort ohne bekannte Option: kein Formular-Echo, neutraler Satz");
  const nach = W({ eingangAm: new Date(JETZT.getTime() - 2 * 3_600_000) });
  faelle.push(["Nachtrag", nach]);
  ok(klar(nach).includes("vielen Dank für Ihre Anfrage von heute.") && !/entschuldigen|angekommen|05\.11\./i.test(klar(nach)), "Nachtrag am selben Tag (2 Std.): „von heute“, keine Entschuldigung, kein Datum, kein „angekommen“ (Gutachten Lead-Sicht, Mangel 14)");
  ok(!klar(W()).includes("ntschuldigen Sie"), "nach 12 Minuten: kein Nachtrag");
  const spaet = W({ eingangAm: new Date(JETZT.getTime() - 13 * 3_600_000) });
  faelle.push(["Nachtrag nach 13 Std.", spaet]);
  ok(klar(spaet).includes("Sie hatten sich heute bei uns gemeldet. Entschuldigen Sie bitte, dass Sie erst jetzt von mir hören, und vielen Dank für Ihre Anfrage."), "nach mehr als 12 Stunden: die Entschuldigung, „heute“ statt Datum");
  const gesternAbend = W({ eingangAm: new Date("2026-11-04T20:30:00Z") });
  faelle.push(["Nachtrag gestern Abend", gesternAbend]);
  ok(klar(gesternAbend).includes("Sie hatten sich gestern Abend bei uns gemeldet."), "Nachtrag: „gestern Abend“");
  const nachEn = W({ sprache: "en", eingangAm: new Date(JETZT.getTime() - 26 * 3_600_000) });
  faelle.push(["Nachtrag en", nachEn]);
  ok(klar(nachEn).includes("You contacted us yesterday. Please excuse that you are only hearing from me now, and thank you for your enquiry."), "Nachtrag britisch: „yesterday“, kein Datum");
  const best = W({ bestandskunde: true });
  faelle.push(["Bestandskunde", best]);
  ok(klar(best).includes("vielen Dank für Ihre Anfrage. Schön, dass Sie sich auch für FIAON Global interessieren. Ihre Angaben sind bei mir angekommen."), "Bestandskunde mit Global-Interesse: eigene Fassung (Gutachten 1, Mangel 1)");
  const wunsch = W({ kanal: "website", wunschzeit: "Dienstag ab 14 Uhr" });
  faelle.push(["Rückruf mit Wunschzeit", wunsch]);
  ok(klar(wunsch).includes("Sie möchten am liebsten zu dieser Zeit angerufen werden: Dienstag ab 14 Uhr. Mein Kollege Daniel Beispiel meldet sich dann bei Ihnen.")
    && klar(wunsch).includes("Lieber gleich einen festen Termin mit mir? Hier geht es, Ihre Angaben sind schon eingetragen:") && !klar(wunsch).includes("Passt Ihnen keine der Zeiten"), "Rückruf statt Termin: seine Wunschzeit gilt, der Link nur als Angebot (Gutachten Lead-Sicht, Mangel 7)");
  const wunschBoese = W({ kanal: "website", wunschzeit: "jederzeit, siehe www.preis-sofort.example" });
  faelle.push(["Wunschzeit mit Adresse", wunschBoese]);
  ok(!klar(wunschBoese).includes("preis-sofort") && klar(wunschBoese).includes("Passt Ihnen keine der Zeiten"), "eine Wunschzeit mit Adresse steht nie in Justins Mail");
  const leerKal = W({ kalenderLeer: true });
  faelle.push(["Kalender leer", leerKal]);
  ok(!klar(leerKal).includes(LINK.url) && !/wählen Sie hier/.test(klar(leerKal)) && klar(leerKal).includes("vereinbart mit Ihnen einen Termin"), "Kalender leer: kein „hier wählen Sie“, sondern wer anruft und den Termin vereinbart (Gutachten Lead-Sicht, Mangel 8)");
  // E-556 Runde 2 (08.12.2026, Fund K3, FMA/E-488): vorher bekam Österreich „mit US-Konto“, „den Weg zum Kapital“, „bis zur Unterschrift
  // bei der Bank“ und „Partner-Anwälten dahinter“ → nachher POSITIONIERUNG-AT, kein Konto, kein Kapital, keine Bank, kein Partner-Satz,
  // kein Preis-Wort (hier über das Altfeld `oesterreich`; die Länder im Einzelnen prüft A23).
  const at = W({ oesterreich: true, antworten: ["vorhaben_1", "kapitalrahmen_ziel_1", "wann_starten_2"].map(A) });
  faelle.push(["Österreich", at]);
  ok(klar(at).includes(GS.WEITERE_SAETZE["POSITIONIERUNG-AT"].de) && klar(at).includes("ob eine US-Gesellschaft zu Ihrem Vorhaben passt und wie wir sie gründen.")
    && !/Konto|Kapital|Bank|Partner|Steuerberat|Unternehmensberat|kostet/.test(klar(at)), "Österreich: POSITIONIERUNG-AT — kein Konto, Kapital, Bank, Partner-Satz, Preis-Wort (Gutachten 1, Mangel 11; Fund K3)");
  const atEn = W({ sprache: "en", oesterreich: true });
  faelle.push(["Österreich en", atEn]);
  ok(klar(atEn).includes(GS.WEITERE_SAETZE["POSITIONIERUNG-AT"].en) && !/account|capital|\bbank\b|partner|tax advis|consultant|costs/.test(klar(atEn)), "Österreich britisch: POSITIONIERUNG-AT — nichts zu Konto, Kapital, Bank, Partnern, Kosten");
  const ohne = W({ link: { url: "https://fiaon.com/#gespraech", anzeige: "fiaon.com/#gespraech", vorausgefuellt: false } });
  faelle.push(["ohne persönlichen Link", ohne]);
  ok(klar(ohne).includes("Ihren Termin mit mir wählen Sie hier:") && !klar(ohne).includes("schon eingetragen"), "ohne persönlichen Link: kein „Ihre Angaben sind schon eingetragen“");
  const leer = W({ name: "" });
  faelle.push(["ohne Namen", leer]);
  const adr = W({ name: "Gewinn Jetzt www.preis-sofort.example" });
  faelle.push(["Name mit Adresse", adr]);
  ok(klar(adr).startsWith("Guten Tag,\n") && !klar(adr).includes("preis-sofort"), "ein Name, der nach Adresse aussieht, kommt nie in die Anrede (Gutachten Sicherheit, Mangel 4)");
  ok(klar(leer).startsWith("Guten Tag,\n") && klar(W({ name: " ", sprache: "en" })).startsWith("Good day,\n"), "ohne Namen: „Guten Tag,“ / „Good day,“");
  for (const art of ["heute", "ab", "persoenlich", "versucht"] as const) for (const sprache of ["de", "en"] as const) {
    faelle.push([`Ruf ${art} ${sprache}`, W({ sprache, ruf: { kollege: "Daniel Beispiel", art, abTag: new Date("2026-11-09T09:00:00Z") } })]);
  }
  faelle.push(["ohne Kollegen", W({ ruf: { kollege: null, art: "persoenlich" } })]);
  for (const [name, m] of faelle) {
    const funde = await LP.leadMailPruefen(m);
    pruefe(funde.length === 0, "jede Fassung: Wand ohne Fund", `${name}: ${funde.join("; ")}`);
    pruefe(!/\bmorgen\b|\btomorrow\b/i.test(klar(m)), "nie „morgen“ (nach Mitternacht falsch, Gutachten 1, Mangel 3)", name);
    pruefe((klar(m).match(/[–—]/g) ?? []).length <= 1, "höchstens ein Gedankenstrich", name);
  }
  sammelAus(faelle.length);
}

abschnitt("A3b Die Link-Wand: was der Lead tippt, wird nie zur fremden Adresse in Justins Mail (Gutachten Sicherheit, Mangel 4)");
{
  ok(T.fremdeAdressen("Ihr Link https://fiaon.com/g/AbCdEfGh23 und www.fiaon.com").length === 0, "fiaon.com ist erlaubt");
  ok(T.fremdeAdressen("viel Erfolg mit https://evil.example/login.").length === 1 && T.fremdeAdressen("siehe preis-sofort.example").length === 1, "jede andere Adresse ist ein Fund");
  ok(T.fremdeAdressen("Treffen am 12.11. um 14.30 Uhr, z. B. bei der U.S. Bank") .length === 0, "Datum, Uhrzeit, Abkürzungen sind keine Adressen");
  const boese = { ...W(), anrede: "Guten Tag Gewinn Jetzt www.preis-sofort.example," };
  ok((await LP.leadMailPruefen(boese as any)).some((f: string) => /fremde Adresse/.test(f)), "die Wand hält eine Mail mit fremder Adresse an");
  // Fix 09.11.2026 (E-481): Maras eigener WhatsApp-Link (wa.me mit dem festen Satz) hielt jede Willkommens-Mail an — „%20“ galt als
  // Prozentzahl, wa.me als fremde Adresse. Jetzt prüft die Wand den Satz; ein Link zu einer anderen Nummer oder mit anderem Text bleibt ein Fund.
  {
    const MB = await import("../shared/fiaon-mara-business");
    const nr = "4915100000000", kennung = "AbCdEfGh23";
    for (const sprache of ["de", "en"] as const) {
      const eigen = MB.waGlobalLink(nr, kennung, sprache)!;
      const mitWa = W({ sprache, whatsapp: { url: eigen } });
      ok(klar(mitWa).includes(eigen), `W mit WhatsApp-Block enthält Maras Link (${sprache})`);
      const funde = await LP.leadMailPruefen(mitWa, { maraNummer: nr });
      ok(funde.length === 0, `W mit Maras eigenem WhatsApp-Link geht durch die Wand (${sprache}): ${funde.join("; ")}`);
      gleich(MB.eigenerWaSatz(eigen, nr), MB.waGlobalSatz(kennung, sprache), `eigenerWaSatz liefert den Satz im Klartext (${sprache})`);
      ok((await LP.leadMailPruefen(W({ sprache, whatsapp: { url: MB.waGlobalLink(nr, null, sprache)! } }), { maraNummer: nr })).length === 0, `auch ohne Kennung (${sprache})`);
      const andereNr = W({ sprache, whatsapp: { url: MB.waGlobalLink("4915199999999", kennung, sprache)! } });
      ok((await LP.leadMailPruefen(andereNr, { maraNummer: nr })).some((f: string) => /fremde Adresse/.test(f)), `Link zu einer anderen Nummer bleibt eine fremde Adresse (${sprache})`);
      const andererText = W({ sprache, whatsapp: { url: `https://wa.me/${nr}?text=${encodeURIComponent("Kredit 100% sicher, ruf an")}` } });
      ok((await LP.leadMailPruefen(andererText, { maraNummer: nr })).length > 0, `Link mit fremdem Text bleibt ein Fund (${sprache})`);
      ok((await LP.leadMailPruefen(mitWa, { maraNummer: null })).some((f: string) => /fremde Adresse|Prozentzahl/.test(f)), `ohne bekannte Mara-Nummer bleibt die Wand streng (${sprache})`);
    }
    gleich(MB.eigenerWaSatz("https://wa.me/4915100000000?text=Hallo&foo=1", nr), null, "Zusatz-Parameter: kein eigener Link");
    gleich(MB.eigenerWaSatz("http://wa.me/4915100000000?text=x", nr), null, "nur https");
    gleich(MB.eigenerWaSatz("https://wa.me/4915100000000?text=%E0%A4%A", nr), null, "kaputte Kodierung: kein eigener Link");
  }
  gleich(T.firmaFuerText("https://evil.example/login"), null, "Firma als Adresse: nie in N3");
  gleich(T.firmaFuerText("Muster Logistik GmbH"), "Muster Logistik GmbH", "echte Firma: bleibt");
  gleich(T.wunschzeitFuerText("Di 14–16 Uhr"), "Di 14–16 Uhr", "Wunschzeit: harmlos bleibt");
  gleich(T.wunschzeitFuerText("<a href=x>jetzt</a>"), null, "Wunschzeit mit Code: nie");
}

abschnitt("A3c Was der Lead mit seiner Antwort will — Absage, keine Mails, keine Anrufe (Gutachten Sicherheit 6 + 13, Lead-Sicht 1)");
{
  const art = (kern: string, betreff = "Re: Ihre Anfrage", vorab: string | null = null) => T.leadAntwortArt({ kern, betreff, vorab });
  for (const t of ["Kein Interesse.", "Nein, danke", "nicht interessiert", "Stopp", "No thanks", "Not interested", "Nein.", "Habe kein Interesse mehr.", "Bitte kontaktieren Sie mich nicht mehr."]) {
    ok(art(t).art === "absage" && art(t).keineAnrufe, `„${t}“ → schriftliche Absage (kein Anruf mehr)`);
  }
  for (const t of ["Bitte keine Mails mehr.", "abmelden", "Please remove me from your list.", "keine weiteren Mails bitte"]) ok(art(t).art === "keine_mails", `„${t}“ → nur keine Mails (anrufen erlaubt)`);
  ok(art("", "Stopp").art === "keine_mails" && art("This message was automatically generated by Gmail.", "Stopp").art === "keine_mails", "die Abmelde-Mail des Mailprogramms (Betreff „Stopp“, leer) → keine Mails, kein Auftrag");
  ok(art("Bitte nicht anrufen, nur per Mail. Wie läuft die Gründung ab?").art === "antwort" && art("Bitte nicht anrufen, nur per Mail.").keineAnrufe, "„bitte nicht anrufen, nur per Mail“ → Antwort ohne Anruf-Auftrag");
  ok(art("Danke, bis Donnerstag!").art === "antwort" && !art("Danke, bis Donnerstag!").keineAnrufe, "„Danke, bis Donnerstag“ → eine Antwort");
  ok(art("Ich habe kein Interesse an einem Kredit, nur an der Gründung.").art === "antwort", "„kein Interesse an …, nur an …“ ist Interesse");
  ok(art("Bitte schreiben Sie mir nicht mehr.", "Re: x", "kein_interesse").art === "keine_mails", "Vorprüfung „kein Interesse“ ohne eindeutige Absage → keine Mails");
}

abschnitt("A4 Wer ruft an — der Wochentag, nie eine Zusage ohne Dienst");
{
  const MO = new Date("2026-11-09T09:00:00Z");
  gleich(T.rufSatz({ kollege: "Daniel Beispiel", art: "heute" }, "de"), "Falls Sie bis dahin noch keinen Termin gewählt haben, ruft Sie mein Kollege Daniel Beispiel heute noch kurz an.", "im Dienst: heute");
  gleich(T.rufSatz({ kollege: "Daniel Beispiel", art: "ab", abTag: MO }, "de"), "Falls Sie bis dahin noch keinen Termin gewählt haben, ruft Sie mein Kollege Daniel Beispiel am Montag ab 9 Uhr kurz an.", "nachts/Wochenende: der Wochentag");
  gleich(T.rufSatz({ kollege: "Daniela Beispiel", weiblich: true, art: "persoenlich" }, "de"), "Falls Sie bis dahin noch keinen Termin gewählt haben, meldet sich meine Kollegin Daniela Beispiel persönlich bei Ihnen.", "abwesend/unbekannt: persönlich, „meine Kollegin“");
  gleich(T.rufSatz({ kollege: "Daniel Beispiel", art: "versucht" }, "de"), "Mein Kollege Daniel Beispiel hat schon versucht, Sie anzurufen, und meldet sich gern noch einmal persönlich bei Ihnen.", "schon angerufen: ehrlich");
  // E-611: Justin ruft selbst an, und die Mail kommt von ihm — vorher stand dort die zuständige Person, die gar nicht angerufen hatte.
  ok(/^Ich habe schon versucht, Sie anzurufen/.test(T.rufSatz({ kollege: null, art: "versucht", selbst: true }, "de")) && /^I have already tried to call you/.test(T.rufSatz({ kollege: null, art: "versucht", selbst: true }, "en")), "Justin hat selbst angerufen: „ich“, deutsch und britisch", [T.rufSatz({ kollege: null, art: "versucht", selbst: true }, "de"), T.rufSatz({ kollege: null, art: "versucht", selbst: true }, "en")]);
  gleich(T.rufSatz({ kollege: null, art: "heute" }, "de"), "Falls Sie bis dahin noch keinen Termin gewählt haben, melden wir uns persönlich bei Ihnen.", "niemand zuständig: „wir“");
  gleich(T.rufSatz({ kollege: "Daniel Beispiel", art: "ab", abTag: null }, "de"), "Falls Sie bis dahin noch keinen Termin gewählt haben, meldet sich mein Kollege Daniel Beispiel persönlich bei Ihnen.", "„ab“ ohne Tag: persönlich");
  gleich(T.rufSatz({ kollege: "Daniel Beispiel", art: "ab", abTag: MO }, "en"), "If you have not chosen a time by then, my colleague Daniel Beispiel will give you a quick call on Monday from 9 am (German time).", "britisch mit deutscher Zeit");
}

abschnitt("A5 N1 · N2 · N3 — im selben Faden, mit dem Link, mit Wissen");
{
  const WAM = new Date("2026-11-05T09:30:00Z");
  const N = (stufe: 1 | 2 | 3, over: Record<string, unknown> = {}) => T.nachfassText(stufe, {
    sprache: "de", name: "Max Mustermann", link: LINK, willkommenAm: WAM, jetzt: new Date("2026-11-06T09:30:00Z"),
    anrufVersuch: null, angaben: "antworten", firma: "Muster Logistik GmbH", ...over,
  } as any);
  const faelle: [string, any][] = [];
  const n1 = N(1); faelle.push(["N1", n1]);
  ok(klar(n1).includes("kurz nachgefragt, ob meine Nachricht von gestern angekommen ist.") && klar(n1).includes("Ihr Termin mit mir ist in einer Minute gebucht, Ihre Angaben sind schon eingetragen:\nhttps://fiaon.com/g/AbCdEfGh23"), "N1: Nachfrage „von gestern“ + derselbe Link, „in einer Minute“ (Gutachten Lead-Sicht, Mangel 15)");
  ok(klar(n1).includes("Oder nennen Sie mir in einer kurzen Antwort zwei, drei Zeiten, dann stimmen wir den Termin mit Ihnen ab.") && !/genau dann/.test(klar(n1)), "N1: keine Zusage „genau dann“ (Gutachten Lead-Sicht, Mangel 2)");
  const n1k = N(1, { kalenderLeer: true }); faelle.push(["N1 Kalender leer", n1k]);
  ok(!klar(n1k).includes(LINK.url) && klar(n1k).includes("Online sind meine Zeiten gerade vergeben."), "N1 ohne freie Zeit: kein Link-Versprechen");
  const n1w = N(1, { jetzt: new Date("2026-11-09T09:30:00Z") }); faelle.push(["N1 nach dem Wochenende", n1w]);
  ok(klar(n1w).includes("ob meine Nachricht vom Donnerstag angekommen ist."), "N1 nach dem Wochenende: „vom Donnerstag“");
  const n1a = N(1, { anrufVersuch: { am: new Date("2026-11-06T08:30:00Z"), kollege: "Daniel Beispiel" } }); faelle.push(["N1 nach Anrufversuch", n1a]);
  ok(klar(n1a).includes("mein Kollege Daniel Beispiel hat heute versucht, Sie anzurufen, leider ohne Glück.") && !klar(n1a).includes("kurz nachgefragt"), "N1 nach „nicht erreicht“: sagt genau das (übernimmt die Info-Mail)");
  const n1as = N(1, { anrufVersuch: { am: new Date("2026-11-06T08:30:00Z"), selbst: true } }); faelle.push(["N1 Justin selbst", n1as]);
  ok(klar(n1as).includes("ich habe heute versucht, Sie anzurufen, leider ohne Glück.") && !/mein(e)? Kolleg/.test(klar(n1as)), "N1 nach Justins eigenem Versuch: „ich habe …“", klar(n1as).slice(0, 300));
  const n1aw = N(1, { anrufVersuch: { am: new Date("2026-11-06T08:30:00Z"), kollege: "Daniela Beispiel", weiblich: true } }); faelle.push(["N1 Kollegin", n1aw]);
  ok(klar(n1aw).includes("meine Kollegin Daniela Beispiel hat heute versucht"), "N1: „meine Kollegin“");
  const n2 = N(2); faelle.push(["N2", n2]);
  // E-556 (08.12.2026): Justins Fassung ohne Festpreis/Paket/no obligation/kostenlos — Schnappschuss bewusst nachgezogen:
  // vorher „Dreißig Minuten, kostenlos, am Telefon:“ → nachher „kostenfrei“; Zeile 3 „… und was es kostet.“ statt „… und den Festpreis für Ihr Paket.“
  ok(klar(n2).includes("1. Sie erzählen mir in zwei, drei Sätzen, was Sie vorhaben (Ihre Angaben aus dem Formular habe ich schon).")
    && klar(n2).includes("3. Passt es, zeige ich Ihnen den Ablauf Schritt für Schritt bis zur Unterschrift bei der Bank und was es kostet.")
    && klar(n2).includes("Dreißig Minuten, kostenfrei, am Telefon:\nhttps://fiaon.com/g/AbCdEfGh23"), "N2: der Ablauf, „Ihre Angaben habe ich schon“, „was es kostet“, „kostenfrei“, der Link");
  const n2n = N(2, { angaben: "nachricht" }); faelle.push(["N2 Nachricht", n2n]);
  ok(klar(n2n).includes("(Ihre Nachricht habe ich schon)."), "N2 nach einer Website-Nachricht");
  const n2o = N(2, { angaben: null }); faelle.push(["N2 ohne Angaben", n2o]);
  ok(klar(n2o).includes("was Sie vorhaben.") && !klar(n2o).includes("habe ich schon"), "N2 ohne Angaben: ohne Zusatz");
  const n3 = N(3); faelle.push(["N3", n3]);
  ok(klar(n3).includes("ich möchte Sie nicht mit Mails überhäufen – das ist meine letzte Nachricht zu Ihrer Anfrage.") && klar(n3).includes("Ihr Link https://fiaon.com/g/AbCdEfGh23 gilt noch bis 05.12.2026, und eine kurze Antwort auf diese Mail genügt.") && klar(n3).includes("Ich wünsche Ihnen viel Erfolg mit Muster Logistik GmbH."), "N3: letzte Mail, Link mit Gültigkeit, Firma");
  const n3u = N(3, { firma: "https://evil.example/login" }); faelle.push(["N3 Firma als Adresse", n3u]);
  ok(klar(n3u).includes("Ich wünsche Ihnen viel Erfolg.") && !klar(n3u).includes("evil"), "N3: eine Firma, die eine Adresse ist, steht nie im Satz (Gutachten Sicherheit, Mangel 4)");
  const n3o = N(3, { link: { ...LINK, bis: null }, firma: null }); faelle.push(["N3 ohne Datum/Firma", n3o]);
  ok(klar(n3o).includes("gilt noch eine Weile") && klar(n3o).includes("Ich wünsche Ihnen viel Erfolg."), "N3 ohne Gültigkeit/Firma: ohne Lücke");
  for (const stufe of [1, 2, 3] as const) faelle.push([`N${stufe} en`, N(stufe, { sprache: "en" })]);
  ok(klar(N(1, { sprache: "en" })).includes("Just a quick note to check whether my message from yesterday reached you."), "N1 britisch");
  for (const [name, m] of faelle) {
    const funde = await LP.leadMailPruefen(m);
    pruefe(funde.length === 0, "jede Fassung: Wand ohne Fund", `${name}: ${funde.join("; ")}`);
    pruefe(m.betreff === `Re: ${T.LEAD_BETREFF[m.sprache as "de" | "en"]}`, "Betreff „Re: …“ (Faden)", name);
    pruefe(m.fussSatz === T.LEAD_FUSS_SATZ[m.sprache as "de" | "en"], "Abmelde-Satz in jeder Mail", name);
    pruefe(T.platzhalterWache(klar(m)).length === 0, "Platzhalter-Wache still", name);
  }
  sammelAus(faelle.length);
}

abschnitt("A6 Die Platzhalter-Wache — keine Mail mit Lücke");
{
  const soll: [string, string][] = [
    ["Guten Tag {{params.name}},", "geschweifte Klammer (Platzhalter)"],
    ["Guten Tag [Name],", "eckiger Platzhalter"],
    ["Guten Tag undefined,", "„undefined“/„null“/„NaN“"],
    ["Guten Tag null,", "„undefined“/„null“/„NaN“"],
    ["Ihr Paket ()", "leere Klammer oder leere Anführung"],
    ["Ihre Firma „“ ist eingetragen", "leere Klammer oder leere Anführung"],
    ["Guten Tag Max , schön", "Leerzeichen vor Satzzeichen (leerer Wert)"],
    ["Ihr Link: https://fiaon.com/g/ gilt", "Link ohne Code"],
    ["Ihr Link: https://fiaon.com/g/AbC gilt", "Link ohne Code"],
    ["Ihre  Angaben", "doppelte Leerstelle im Satz"],
  ];
  for (const [text, wache] of soll) ok(T.platzhalterWache(text).includes(wache), `„${text}“ → ${wache}`);
  for (const text of ["Ihr Link: https://fiaon.com/g/AbCdEfGh23", "Die Nullnummer bleibt.", "Ihre Angaben (etwa 30 Minuten) – gern.", klar(W()), klar(W({ sprache: "en" }))]) {
    gleich(T.platzhalterWache(text).join("; "), "", `still bei „${text.slice(0, 40).replace(/\n/g, " ")}…“`);
  }
}

abschnitt("A7 Die Stopp-Tabelle — die erste zutreffende Regel");
{
  const LEER = { privat: false, kunde: false, abgemeldet: false, unzustellbar: false, termin: false, antwort: false, vonHand: false, anrufErgebnis: null, firmaStatus: null, infoMail: false, angebot: false };
  gleich(T.leadStoppGrund(LEER), null, "nichts → es darf weitergehen");
  for (const [feld, grund] of [["privat", "privat"], ["kunde", "kunde"], ["abgemeldet", "abgemeldet"], ["unzustellbar", "unzustellbar"], ["termin", "termin"], ["antwort", "antwort"], ["vonHand", "von_hand"], ["infoMail", "info_mail"], ["angebot", "angebot"]] as const) {
    gleich(T.leadStoppGrund({ ...LEER, [feld]: true }), grund, `${feld} → ${grund}`);
  }
  for (const e of T.STOPP_ANRUF) gleich(T.leadStoppGrund({ ...LEER, anrufErgebnis: e }), "ergebnis", `Anruf „${e}“ → Stopp (der Mensch übernimmt)`);
  for (const e of ["nicht_erreicht", "mailbox"]) gleich(T.leadStoppGrund({ ...LEER, anrufErgebnis: e }), null, `Anruf „${e}“ → weiter (N1 sagt es)`);
  for (const s of T.STOPP_FIRMA) gleich(T.leadStoppGrund({ ...LEER, firmaStatus: s }), "kein_interesse", `Firma „${s}“ → Stopp`);
  gleich(T.leadStoppGrund({ ...LEER, firmaStatus: "wiedervorlage" }), null, "Firma „wiedervorlage“ → weiter");
  gleich(T.leadStoppGrund({ ...LEER, privat: true, kunde: true, termin: true }), "privat", "Privat-Weg vor allem anderen");
  gleich(T.leadStoppGrund({ ...LEER, termin: true, antwort: true }), "termin", "Termin vor Antwort");
  const gruende = ["privat", "kunde", "abgemeldet", "unzustellbar", "termin", "antwort", "von_hand", "ergebnis", "kein_interesse", "info_mail", "angebot"] as const;
  ok(gruende.every((g) => !!T.STOPP_TEXT[g]), "jeder Stopp-Grund hat seinen Satz fürs Cockpit");
}

abschnitt("A8 Das Mail-Budget — höchstens eine am Tag, fünf bis zum Gespräch");
{
  gleich(T.LEAD_POST_VORGABE.budgetTag, 1, "Tagesdeckel 1");
  gleich(T.LEAD_POST_VORGABE.budgetGesamt, 5, "Gesamtdeckel 5");
  gleich(T.leadMailBudget({ letzte24h: 0, gesamt: 0 }).ok, true, "erste Mail: ja");
  gleich(T.leadMailBudget({ letzte24h: 1, gesamt: 1 }).ok, false, "zweite am selben Tag: nein");
  gleich(T.leadMailBudget({ letzte24h: 0, gesamt: 4 }).ok, true, "die fünfte: ja");
  gleich(T.leadMailBudget({ letzte24h: 0, gesamt: 5 }).ok, false, "die sechste: nein");
}

abschnitt("A9 Werktage, Feiertage, Fälligkeit (10 Uhr Berlin), Sendefenster");
{
  const DE = LP.feiertagFuer("DE"), AT = LP.feiertagFuer("AT");
  ok(istFeiertag("DE", "2026-12-25") && istFeiertag("AT", "2026-12-08") && !istFeiertag("DE", "2026-12-08"), "Feiertags-Kalender DE/AT");
  gleich(T.werktagPlus("2026-12-24", 1, DE), "2026-12-28", "Heiligabend +1 Werktag → Montag 28.12. (Weihnachten, Wochenende)");
  gleich(T.werktagPlus("2026-11-06", 1, DE), "2026-11-09", "Freitag +1 → Montag");
  gleich(T.werktagPlus("2026-11-05", 3, DE), "2026-11-10", "Donnerstag +3 → Dienstag");
  gleich(T.werktagPlus("2026-11-05", 7, DE), "2026-11-16", "Donnerstag +7 → Montag übernächste Woche");
  gleich(T.werktagPlus("2026-12-07", 1, AT), "2026-12-09", "Österreich: 8.12. ist Feiertag");
  gleich(T.werktagPlus("2026-12-07", 1, DE), "2026-12-08", "Deutschland: 8.12. ist Werktag");
  const nacht = new Date("2026-11-05T22:00:00Z"); // Do 23:00 Berlin
  gleich(LP.nachfassFaelligAm(nacht, 1).toISOString(), "2026-11-09T09:00:00.000Z", "W Do 23 Uhr → Anruf Fr → N1 erst Mo 10 Uhr (Gutachten Lead-Sicht, Mangel 5)");
  gleich(LP.nachfassFaelligAm(new Date("2026-11-04T22:55:00Z"), 1).toISOString(), "2026-11-06T09:00:00.000Z", "W Mi 23:55 → N1 nicht vor 10 Uhr am übernächsten Tag (Fr)");
  gleich(LP.nachfassFaelligAm(new Date("2026-11-05T09:00:00Z"), 1).toISOString(), "2026-11-06T09:00:00.000Z", "W Do 10 Uhr (im Dienst) → N1 Fr 10 Uhr (24 Stunden)");
  gleich(LP.nachfassFaelligAm(new Date("2026-11-05T14:00:00Z"), 1).toISOString(), "2026-11-06T14:00:00.000Z", "W Do 15 Uhr → N1 frühestens 24 Stunden später");
  gleich(LP.nachfassFaelligAm(nacht, 2).toISOString(), "2026-11-10T09:00:00.000Z", "→ N2 Di 10 Uhr (+3 Werktage)");
  gleich(LP.nachfassFaelligAm(nacht, 3).toISOString(), "2026-11-16T09:00:00.000Z", "→ N3 Mo 10 Uhr (+7 Werktage)");
  gleich(LP.nachfassFaelligAm(new Date("2026-06-05T08:00:00Z"), 1).toISOString(), "2026-06-08T08:00:00.000Z", "Sommerzeit: Fr 10 Uhr → Mo 10 Uhr MESZ");
  gleich(LP.nachfassFaelligAm(new Date("2026-12-24T09:00:00Z"), 1).toISOString(), "2026-12-28T09:00:00.000Z", "über Weihnachten");
  gleich(T.imSendefenster(new Date("2026-11-09T09:00:00Z"), DE), true, "Mo 10:00 im Fenster");
  gleich(T.imSendefenster(new Date("2026-11-09T07:59:00Z"), DE), false, "Mo 08:59 nicht");
  gleich(T.imSendefenster(new Date("2026-11-09T16:59:00Z"), DE), true, "Mo 17:59 im Fenster");
  gleich(T.imSendefenster(new Date("2026-11-09T17:00:00Z"), DE), false, "Mo 18:00 nicht");
  gleich(T.imSendefenster(new Date("2026-11-07T09:00:00Z"), DE), false, "Samstag nicht");
  gleich(T.imSendefenster(new Date("2026-12-25T09:00:00Z"), DE), false, "Weihnachten nicht");
}

abschnitt("A10 „keine Mails“ — eindeutig, nie ein Halbsatz");
{
  for (const t of ["keine Mails", "Bitte keine Mails mehr.", "Keine weiteren Mails bitte", "Stopp", "STOP!", "abmelden", "Kein Interesse.", "Habe kein Interesse.",
    "No more emails please", "Please remove me from your list.", "Können Sie mich bitte austragen?", "Schreiben Sie mir bitte nicht mehr.",
    "Keine Mails mehr.\n\nViele Grüße\nMax Mustermann", "Nein, danke", "Ich möchte keine Mails von Ihnen."]) {
    ok(T.keineMailsGewuenscht(t), `„${t.replace(/\n/g, " ⏎ ")}“ → Abmeldung`);
  }
  for (const t of ["Ich habe keine Mail mit dem Link bekommen, können Sie mich anrufen?", "Ich habe kein Interesse an einem Kredit, nur an der Gründung.",
    "Sind Sie so etwas wie ein One-Stop-Shop?", "Passt Ihnen Mittwoch 14 Uhr?", "Keine Eile – nächste Woche passt auch.",
    "Kein Interesse.\n\nAber eine Frage hätte ich noch: Wie lange dauert die Gründung einer LLC in Delaware ungefähr, und was brauchen Sie dafür von mir?"]) {
    ok(!T.keineMailsGewuenscht(t), `„${t.slice(0, 60).replace(/\n/g, " ⏎ ")}…“ → keine Abmeldung (er fragt nach)`);
  }
}

abschnitt("A11 Die Wunschzeit in seiner Antwort");
{
  const j = JETZT; // Do 05.11. 15:00 Berlin
  const w = (t: string) => { const r = T.wunschzeitErkennen(t, j); return r ? `${r.tag} ${r.zeit}` : null; };
  gleich(w("Passt Ihnen Mittwoch 14 Uhr?"), "2026-11-11 14:00", "„Mittwoch 14 Uhr“");
  gleich(w("Gern morgen um 10"), "2026-11-06 10:00", "„morgen um 10“");
  gleich(w("am 12.11. um 15:30 wäre gut"), "2026-11-12 15:30", "„am 12.11. um 15:30“");
  gleich(w("tomorrow at 3 pm works"), "2026-11-06 15:00", "„tomorrow at 3 pm“");
  gleich(w("heute um 17 Uhr"), "2026-11-05 17:00", "„heute um 17 Uhr“ (noch in der Zukunft)");
  gleich(w("heute um 9"), null, "„heute um 9“ liegt zurück → keine");
  gleich(w("Donnerstag 10 Uhr"), "2026-11-12 10:00", "derselbe Wochentag = nächste Woche");
  gleich(w("Guten Morgen, gerne nächste Woche"), null, "„Guten Morgen“ ist ein Gruß, „nächste Woche“ uneindeutig");
  gleich(w("Freitag 22 Uhr"), null, "22 Uhr: außerhalb 7–20 Uhr");
  gleich(w("Fr. Müller ruft Sie zurück"), null, "„Fr.“ ist kein Freitag");
  gleich(w("Montag"), null, "ohne Uhrzeit: keine");
}

abschnitt("A12 Die Privatkunden-Weiche — nach dem Anliegen");
{
  const pw = (ein: Partial<{ nachricht: string | null; privatBestand: boolean; zahlend: boolean; firmaBrauchbar: boolean; globalInteresse: boolean }>) =>
    T.privatWeiche({ nachricht: null, privatBestand: false, zahlend: false, firmaBrauchbar: true, globalInteresse: false, ...ein }).weg;
  gleich(pw({ nachricht: "Seit Wochen meldet sich niemand. Das ist eine Frechheit, ich will mein Geld zurück." }), "beschwerde", "drei starke Signale → Beschwerde");
  gleich(pw({ nachricht: "Das wurde mir so versprochen.", privatBestand: true }), "beschwerde", "ein starkes Signal + Privat-Bestand → Beschwerde");
  gleich(pw({ nachricht: "Das wurde mir so versprochen." }), "global", "ein starkes Signal, Firma, kein Bestand → Global (keine Fehlweiche)");
  gleich(pw({ privatBestand: true, firmaBrauchbar: false }), "privat", "Privat-Bestand ohne Global-Interesse, ohne Firma → Privatkunde");
  gleich(pw({ privatBestand: true, firmaBrauchbar: false, globalInteresse: true }), "bestandskunde", "Privat-Bestand MIT Global-Interesse → bleibt Global-Lead");
  gleich(pw({ privatBestand: true }), "bestandskunde", "Privat-Bestand mit echter Firma → bleibt Global-Lead");
  gleich(pw({}), "global", "nichts → Global");
}

abschnitt("A13 Die Matrix „Mail – Auslöser – Absender – Stopp“ gegen den Motor");
{
  gleich(T.LEAD_MAIL_MATRIX.length, 10, "zehn Mails (mit der Absage global_termin_absage)");
  for (const z of T.LEAD_MAIL_MATRIX) ok(z.antwortAn.startsWith("js@") && z.stopp.trim().length > 1 && z.ausloeser.trim().length > 5, `${z.mail}: Antwort an js@, Auslöser und Stopp benannt`);
  ok(T.LEAD_MAIL_MATRIX.filter((z) => /^(W|N\d)/.test(z.mail)).every((z) => z.absender.startsWith("js@")), "W, N1–N3: aus js@ (Justin)");
  for (const ev of ["global_termin", "global_termin_erinnerung", "global_termin_kurz", "global_nicht_erreicht", "global_termin_absage"]) {
    const a = absenderFuer(ev), r = antwortAnFuer(ev, { antwort_an: "js@fiaon.com" });
    ok(a.name === "FIAON Global" && a.email === "welcome@fiaon.com", `${ev}: Absender „FIAON Global“ <welcome@> (Business-Rahmen, nie „FIAON Welcome“)`);
    gleich(r.email, LP.LEAD_POSTFACH, `${ev}: beim Lead-Gespräch Antworten an Justin (js@)`);
    gleich(antwortAnFuer(ev).email, "welcome@fiaon.com", `${ev}: ohne Lead (Startgespräch zahlender Kunden) Antworten an welcome@ (Gutachten Technik, Mangel 9)`);
    gleich(antwortAnFuer(ev, { antwort_an: "boese@fremd.example" }).email, "welcome@fiaon.com", `${ev}: eine fremde Antwort-Adresse gilt nie`);
    ok(T.LEAD_MAIL_MATRIX.some((z) => z.mail.endsWith(ev) && z.absender === "FIAON Global <welcome@>"), `${ev}: steht so in der Matrix`);
  }
  const tb = absenderFuer("termin_bestaetigung"), tr = antwortAnFuer("termin_bestaetigung");
  ok(tb.name !== "FIAON Global" && tr.email === tb.email, "termin_bestaetigung (Privatkunden) unverändert: Antwort an den Absender");
}

abschnitt("A14 Bestätigung global_termin (de + en): seine Sätze, keine Platzhalter-Zeilen, Pflichtzeile, kein Institut-Satz");
{
  const { globalTerminPayload } = await import("../server/lib/fiaon-global-termin");
  const ant = ["vorhaben_3", "kapitalrahmen_ziel_2", "wann_starten_1"].map(A);
  for (const sprache of ["de", "en"] as const) {
    const lab = sprache === "de" ? { firma: "Unternehmen: ", paket: "Paketwunsch: ", angaben: "Ihre Angaben aus dem Formular liegen uns vor.", nr: `${FIAON_FIRMA.register} Nr. ${FIAON_FIRMA.companyNo}` }
      : { firma: "Company: ", paket: "Package of interest: ", angaben: "We have the details from your form.", nr: `${FIAON_FIRMA.register} No. ${FIAON_FIRMA.companyNo}` };
    const basis = { email: "lead@pruef.example", name: "Max Mustermann", telefon: "+49 30 00000000", ansprechpartner: "Justin Schwarzott", datumText: "11.11.2026", uhrzeit: "14:00", stornoToken: "a".repeat(48), sprache, beginn: new Date("2026-11-11T13:00:00Z") };
    const meta = mailRendern("global_termin", globalTerminPayload({ ...basis, firma: "Max Mustermann (Firma noch offen)", paketText: null, paket: null, angabenSatz: T.angabenSatz(ant, sprache), lead: true }) as any)!;
    ok(!!meta && meta.fehlend.length === 0, `${sprache} Meta-Lead: kein Platzhalter ohne Wert (${meta?.fehlend.join(",")})`);
    ok(meta.text.includes(lab.angaben) && meta.text.includes(T.vorhabenSatz(ant, sprache).satz), `${sprache}: „Ihre Angaben liegen uns vor“ mit seinem Vorhaben in einem Satz`);
    ok(!/\$|€|\(Beides/.test(meta.text), `${sprache}: kein Betrag, keine Klammer aus dem Formular`);
    ok(!meta.text.includes("Firma noch offen") && !meta.text.includes(lab.firma), `${sprache}: Platzhalter-Firma → Zeile „Unternehmen“ entfällt`);
    ok(!meta.text.includes(lab.paket), `${sprache}: kein Paketwunsch → keine Zeile „noch offen“`);
    ok(meta.text.includes(lab.nr) || meta.html.includes(lab.nr), `${sprache}: Pflichtzeile mit Registernummer im Fuß`);
    ok(!BANK_SATZ.test(meta.text) && !radarBankVorbehalt(meta.text), `${sprache}: KEIN Institut-Satz (E-468)`);
    ok(meta.absender.name === "FIAON Global" && meta.absender.email === "welcome@fiaon.com" && meta.antwortAn.email === "js@fiaon.com", `${sprache}: FIAON Global <welcome@>, Antwort an js@`);
    if (sprache === "de") ok(!/\b(du|dich|dir|dein\w*)\b/i.test(meta.text), "de: Sie-Form");
    ok(meta.html.includes(sprache === "de" ? "Diese Nachricht betrifft Ihr Gespräch mit FIAON Global." : "This message relates to your booked call.") && !/Vorgang|your order/.test(meta.html) && !meta.text.includes("fiaon.com/business ·") && !meta.html.includes(">fiaon.com/business<"), `${sprache}: Fuß ohne „Vorgang/order“, Link fiaon.com (Gutachten Lead-Sicht, Mangel 17)`);
    ok(meta.text.includes(sprache === "de" ? "FIAON koordiniert; Rechts- und Steuerberatung leisten Partnerkanzleien auf Ihr Mandat." : "FIAON coordinates; legal and tax matters are handled by partner lawyers and tax advisers under your own engagement."), `${sprache}: der Rollensatz ohne „Bank“ (Gutachten Sicherheit, Mangel 12)`);
    // Gutachten Sicherheit, Mangel 1 (KRITISCH): was ein Besucher tippt, wird nie zu klickbarem HTML in unserer Mail.
    const boese = mailRendern("global_termin", globalTerminPayload({ ...basis, name: '<a href="https://evil.example/login">Termin bestätigen</a>', firma: '<img src="https://evil.example/x.png">Muster GmbH', telefon: '<a href="https://evil.example">+49</a>', paketText: '<b>x</b>', paket: null, angabenSatz: "", lead: true }) as any)!;
    ok(!/<a href="https:\/\/evil/.test(boese.html) && !/<img src="https:\/\/evil/.test(boese.html) && boese.html.includes("&lt;a href="), `${sprache}: HTML aus Name, Firma, Telefon steht nur unschädlich in der Bestätigung`);
    const web = mailRendern("global_termin", globalTerminPayload({ ...basis, firma: "Muster Logistik GmbH", paketText: sprache === "de" ? "Global Struktur" : null, paket: GLOBAL_PAKETE[0].key, angabenSatz: "" }) as any)!;
    // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 1): Die Zeile „Paketwunsch“ steht nicht mehr in der Mail (ein Produkt statt Pakete) —
    // auch dann nicht, wenn eine alte Buchung noch einen Wunsch trägt. Vorher: „Firma und Paket stehen“.
    ok(!!web && web.fehlend.length === 0 && web.text.includes(`${lab.firma}Muster Logistik GmbH`) && !web.text.includes(lab.paket) && !/Global Struktur|Paket|package/i.test(web.text),
      `${sprache} Website-Lead: die Firma steht, keine Lücke — und kein Paketwunsch, kein „Paket“ mehr in der Mail (Runde 4)`);
    // Der Satz „Wir besprechen …“ kommt aus terminGespraechSatz: ohne Land die vorsichtige Fassung, für Deutschland Justins Satz ohne den Paket-Halbsatz.
    const deMail = mailRendern("global_termin", globalTerminPayload({ ...basis, firma: "Muster Logistik GmbH", paketText: null, paket: null, angabenSatz: "", land: "DE" }) as any)!;
    ok(web.text.includes(T.terminGespraechSatz(sprache, null)) && deMail.text.includes(T.terminGespraechSatz(sprache, "DE")) && deMail.fehlend.length === 0
      && deMail.text.includes(sprache === "de" ? "wir kümmern uns um alles bis zur Unterschrift bei der Bank." : "we take care of everything right through to the signature at the bank."),
      `${sprache} Terminbestätigung: der Satz „Wir besprechen …“ aus terminGespraechSatz — ohne Land vorsichtig, Deutschland mit Justins Satz (Runde 4)`);
    ok(!web.text.includes(lab.angaben), `${sprache} ohne Antworten: kein Angaben-Absatz`);
  }
}

abschnitt("A15 Vortag-Mail: der freigegebene Absatz — mit Antworten nur, was fehlt");
{
  gleich(T.vorbereitungHtml(null, "de"), T.VORBEREITUNG_FREIGEGEBEN.de.replace(/\n/g, "<br />"), "ohne Antworten: Wort für Wort der freigegebene Absatz (E-458)");
  gleich(T.vorbereitungHtml([], "en"), T.VORBEREITUNG_FREIGEGEBEN.en.replace(/\n/g, "<br />"), "britisch ebenso");
  const v1 = T.vorbereitungHtml(["vorhaben_3", "kapitalrahmen_ziel_2"].map(A), "de");
  ok(v1.includes("Ihre Angaben aus dem Formular liegen uns vor. Damit das Gespräch Ihnen viel bringt, notieren Sie gern noch, wo Sie bzw. Ihr Unternehmen ansässig sind.") && !v1.includes("– ") && !v1.includes("liegen mir vor") && !v1.includes("was Sie in den USA vorhaben"), "Vorhaben + Rahmen bekannt: EIN Satz (uns, keine Liste mit einem Punkt — Gutachten Lead-Sicht, Mangel 13)");
  const v2 = T.vorbereitungHtml([A("wofuer_1")], "de");
  ok(v2.includes("ansässig sind,") && v2.includes("welches Ziel Sie für Ihren Kapitalrahmen haben.") && !v2.includes("was Sie in den USA vorhaben"), "nur das Vorhaben bekannt: Sitz + Rahmen");
  const v3 = T.vorbereitungHtml([A("kapitalrahmen_ziel_1")], "en");
  ok(v3.includes("where you or your company are based,") && v3.includes("what you plan to do in the US") && !v3.includes("capital limit"), "nur der Rahmen bekannt (britisch): Sitz + Vorhaben");
  ok(!/\d|\$|€/.test(v1 + v2 + v3), "keine Zahl, nichts vom Lead");
  const def = MAKE_EVENT_REGISTRY.find((e: any) => e.type === "global_termin_erinnerung") as any;
  const m = mailRendern("global_termin_erinnerung", { ...def.example, vorbereitung_html: v1, antwort_an: "js@fiaon.com" })!;
  ok(!!m && m.fehlend.length === 0 && m.text.includes("wo Sie bzw. Ihr Unternehmen ansässig sind") && !/<br/.test(m.text), "Vortag-Mail rendert, der Absatz steht im Text-Teil als Zeilen");
  ok(m.absender.name === "FIAON Global" && m.antwortAn.email === "js@fiaon.com", "Vortag (Lead-Gespräch): FIAON Global, Antwort an js@");
  // Gutachten Lead-Sicht, Mangel 3: die Absage durch uns — Business-Rahmen, nie die Privat-Vorlage.
  const abs = MAKE_EVENT_REGISTRY.find((e: any) => e.type === "global_termin_absage") as any;
  for (const sprache of ["de", "en"] as const) {
    const a = mailRendern("global_termin_absage", { ...abs.example, ...(sprache === "en" ? { sprache: "en" } : {}), antwort_an: "js@fiaon.com" })!;
    ok(!!a && a.fehlend.length === 0 && a.absender.name === "FIAON Global" && a.antwortAn.email === "js@fiaon.com", `Absage ${sprache}: rendert, FIAON Global, Antwort an js@`);
    ok(!/Bonität|Akte|SCHUFA|Löschung|\b(du|dich|dir|dein\w*)\b/i.test(a.text) && a.text.includes(abs.example.neu_buchen_link), `Absage ${sprache}: kein Privat-Rahmen („Bonität“, „Akte“), Sie-Form, der persönliche Link`);
    ok(!wandPruefen(a.text, ["aufgabe_an_betreuer", "notiz_an_betreuer"]).some((f: any) => f.art !== "floskel") && !radarBankVorbehalt(a.text), `Absage ${sprache}: Wortwand und Bank-Satz sauber`);
  }
}

abschnitt("A16 Motor: eine Datenzeile aus nur einem leeren Platzhalter entfällt — und zählt als Lücke (außer wahlweise)");
{
  const def = MAKE_EVENT_REGISTRY.find((e: any) => e.type === "termin_bestaetigung") as any;
  const mit = mailRendern("termin_bestaetigung", def.example)!;
  ok(mit.text.includes("Gespräch: ") && !mit.fehlend.includes("termin_art"), "mit Terminart: Zeile „Gespräch“ steht");
  const { termin_art: _weg, ...ohne } = def.example;
  const o = mailRendern("termin_bestaetigung", ohne)!;
  ok(!o.text.includes("Gespräch: ") && o.fehlend.includes("termin_art"), "ohne Terminart: die leere Zeile entfällt UND bleibt eine gemeldete Lücke");
}

abschnitt("A17 Info-Mail nach dem Anruf (E-556): ein Produkt, Länder, Gesprächsperson — Lead ohne Preisliste, ohne Geld-zurück");
{
  // E-556 (08.12.2026), vorher → nachher: Vorher erwartete A17 die Paket-Info-Mail — die Bedingungen der Geld-zurück-Zusage der
  // Pakete, Justins Satz „wir kümmern uns um alles bis zur Unterschrift bei der Bank“ und beim Lead „bespricht Justin Schwarzott
  // mit Ihnen im Gespräch“. Nachher: die neue Info-Mail aus shared/fiaon-global-vertrieb.ts (Teil A1), neue Optionen `land` und
  // `lead.gespraechMit`. Jede Erwartung ist aus deren Code und den festen Sätzen abgeleitet (shared/fiaon-global-saetze.ts).
  const V = await import("../shared/fiaon-global-vertrieb");
  const S = await import("../shared/fiaon-global-saetze");
  const { GLOBAL_PFLICHTHINWEIS, GLOBAL_ROLLEN, GLOBAL_KAPITAL_FREI } = await import("../shared/fiaon-global");
  const { GLOBAL_GESPRAECH_URL } = await import("../shared/fiaon-global-wege");
  const { globalWortPruefen } = await import("../shared/fiaon-global-wortregeln");
  const ILINK = "https://fiaon.com/g/AbCdEfGh23";
  // Erfundene Menschen (Repo öffentlich): wer die Mail schickt, wer das Erstgespräch führt.
  const GP_TEXT = V.infoMailGespraechMit({ justin: false, name: "Erika Beispiel" });
  const S7 = S.satz("S7"), FRIST = S.GELD_ZURUECK.de.mittel[0];
  const ZAHLUNG = `Sie zahlen per Rechnung und Überweisung an die ${FIAON_FIRMA.name}.`;
  // Bauplan Regel 2: was aus der Paket-Zeit nie mehr in der Info-Mail steht.
  const ALT = /\bpakete?\b|paketpreis|festpreis|einmalpreis|einmalig|team vor ort|global (?:struktur|banking|kapital|vip)\b|steuerberater|partner-?anw(?:a|ä)lt|liegen bei partnern|kostenlos|herr schwarzott|garant|unverbindlich|keine zusage|\bberat(?:ung|en)\b|\bexpress\b|kartenleiter|#pakete|\?paket=/i;
  const ALTE_SAETZE = [GLOBAL_GELD_ZURUECK.de.text, GLOBAL_GELD_ZURUECK.de.bedingungen, GLOBAL_GELD_ZURUECK.de.kurz, GLOBAL_KAPITAL_FREI.de.satz,
    GLOBAL_ROLLEN.de.partner, GLOBAL_ROLLEN.de.kosten, "bis zur Unterschrift bei der Bank", "bespricht Justin Schwarzott mit Ihnen im Gespräch"];
  // Bauplan Regel 3: Österreich (und ein unbekanntes Land) ohne Finanzierung, Auszahlung, Konto, Karte, Betrag, „Unternehmensberatung“.
  const AT_WAND = /finanzierung|auszahlung|\bkont(?:o|en)\w*|karte|kapital|kredit|€|us-dollar|unternehmensberatung/i;
  const CH_WAND = /\bkont(?:o|en)\w*|karte/i;
  let nI = 0;
  for (const land of ["DE", "CH", "AT", "ANDERES", null] as const) for (const lead of [false, true]) for (const art of ["erreicht", "nicht_erreicht", "neutral"] as const) {
    nI++;
    const m = globalInfoMail({ ansprechpartner: "Frau Beispiel", firma: "Beispiel GmbH", agentName: "Paula Beispiel", art, land, lead: lead ? { link: ILINK, gespraechMit: GP_TEXT } : null });
    const t = m.text;
    const fall = `${land ?? "unbekannt"}·${lead ? "Lead" : "kalt"}·${art}`;
    const vorsichtig = land === null || land === "AT";
    const dach = land === "DE" || land === "CH";
    pruefe(!BANK_SATZ.test(t) && !radarBankVorbehalt(t), "kein Institut-Satz (E-468) — auch keiner mehr in den Bedingungen einer Zusage", `${fall}: ${radarBankVorbehalt(t) ?? (BANK_SATZ.exec(t) ?? [""])[0]}`);
    pruefe(wandPruefen(t).length === 0, "Wortwand (wandPruefen) ohne Fund", `${fall}: ${wandPruefen(t).map((f) => f.treffer).join(", ")}`);
    pruefe(globalWortPruefen(t).length === 0, "Global-Regeln (globalWortPruefen) ohne Fund", `${fall}: ${globalWortPruefen(t).map((f) => f.treffer).join(", ")}`);
    pruefe(!ALT.test(t), "kein Paket, Festpreis/Einmalpreis, „Team vor Ort“, Partner-Satz, „kostenlos“, „Herr Schwarzott“, Beratung (Bauplan Regel 2)", `${fall}: ${(ALT.exec(t) ?? [""])[0]}`);
    pruefe(!ALTE_SAETZE.some((s) => t.includes(s)) && !GLOBAL_PAKETE.some((g) => t.includes(g.de.name) || t.includes(globalPreisText(g.key))),
      "kein Satz und kein Preis aus der Paket-Zeit (Geld-zurück der Pakete, Kapital für Europa, Partner-Rollen, Bank-Satz)", fall);
    pruefe(T.platzhalterWache(t).length === 0 && T.fremdeAdressen(t).length === 0, "Platzhalter-Wache still, nur Adressen auf fiaon.com", `${fall}: ${[...T.platzhalterWache(t), ...T.fremdeAdressen(t)].join("; ")}`);
    pruefe(!/\b(du|dich|dir|dein\w*)\b/i.test(t), "Sie-Form", fall);
    pruefe(m.betreff === (art === "erreicht" ? "FIAON Global — die Unterlagen zu unserem Gespräch (Beispiel GmbH)" : "FIAON Global — in Kürze, worum es geht (Beispiel GmbH)"), "Betreff wie bisher", fall);
    pruefe(t.startsWith("Guten Tag Frau Beispiel,\n\n") && t.endsWith(`Freundliche Grüße\nPaula Beispiel\nFIAON Global · ${S.weitererSatz("PRODUKTNAME")}\nfiaon.com`), "Anrede, Gruß mit dem Produktnamen", fall);
    pruefe(t.includes(S.weitererSatz(vorsichtig ? "POSITIONIERUNG-AT" : "POSITIONIERUNG")) && !t.includes(S.weitererSatz(vorsichtig ? "POSITIONIERUNG" : "POSITIONIERUNG-AT")),
      "Positionierung: Österreich/unbekannt POSITIONIERUNG-AT, sonst POSITIONIERUNG", fall);
    pruefe(!vorsichtig || !AT_WAND.test(t), "Österreich/unbekannt: kein Betrag, keine Finanzierung, Auszahlung, kein Konto, Karte, Kapital, Kredit, keine „Unternehmensberatung“", `${fall}: ${(AT_WAND.exec(t) ?? [""])[0]}`);
    // E-556 Runde 3 (Fund K2-5): ein anderes Land wie die Schweiz (vorher nur die Schweiz) — dieselbe Regel wie in W und N.
    pruefe((land !== "CH" && land !== "ANDERES") || !CH_WAND.test(t), "Schweiz und ein anderes Land: kein Konto- und kein Kartenwort (K2-5)", `${fall}: ${(CH_WAND.exec(t) ?? [""])[0]}`);
    pruefe(t.includes(V.honorarrechnerUrl()) === dach, "Honorarrechner nur für Deutschland und die Schweiz", fall);
    pruefe(!t.includes(S7) || t.includes(`${S7}\n${FRIST}`), "Geld zurück nie ohne die Frist-Zeile (Team-Leitfaden Abschnitt 6)", fall);
    if (lead) {
      pruefe(t.includes(`Ihr Erstgespräch führt ${GP_TEXT}: kostenfrei, etwa dreißig Minuten, am Telefon.`), "Lead: „Ihr Erstgespräch führt …“ mit der Gesprächsperson, kostenfrei, dreißig Minuten", fall);
      pruefe(vorsichtig ? t.includes("zu Ihrem Vorhaben passt und wie wir sie gründen.") && !t.includes("was es kostet") : t.includes("zu Ihrem Vorhaben passt, wie der Ablauf ist und was es kostet."),
        "Lead: Danach-Satz — Österreich/unbekannt „wie wir sie gründen“, sonst „was es kostet“", fall);
      pruefe(t.includes(`Ihren Termin wählen Sie hier, Ihre Angaben sind schon eingetragen:\n${ILINK}`) && t.includes("Oder antworten Sie auf diese E-Mail."), "Lead: sein persönlicher Terminlink, Antwort per Mail", fall);
      pruefe(!/€|US-Dollar/.test(t) && !t.includes(S.satz("S12")) && !t.includes(S.weitererSatz("HONORAR-AT")) && !t.includes("So arbeiten wir:"), "Lead: keine Preisliste, kein Honorarsatz, keine Schritte (das bespricht die Gesprächsperson)", fall);
      pruefe(!t.includes(S7) && !/erstatt|geld zurück|geld-zurück/i.test(t), "Lead: kein Geld-zurück", fall);
      pruefe(t.includes(`Ihr Honorar sehen Sie vorab im Honorarrechner auf fiaon.com, bevor Sie sich festlegen:\n${V.honorarrechnerUrl()}`) === dach, "Lead: Honorarrechner-Hinweis nur DE/CH", fall);
      pruefe(t.includes(`Was Sie wissen sollten:\n- ${S.beleg("eigentum")}\n- ${S.satz("S10")}\n- Was Sie zu Steuern und Meldepflichten wissen sollten, steht hier: ${V.GLOBAL_FRAGEN_URL}`), "Lead: „Was Sie wissen sollten“ — Eigentum, S10, Fragen-Seite", fall);
      pruefe(!t.includes(GLOBAL_GESPRAECH_URL), "Lead: kein allgemeiner Gesprächslink — er hat seinen persönlichen", fall);
    } else {
      const vier = S.vierSchritte("de", land === null || land === "AT" ? "AT" : land);
      // E-556 Runde 3 (Fund K2-5): ein anderes Land bekommt nur Platz 1 (als Satz, ohne „1.“) und danach den Leitfaden-Satz — keine
      // Schritte zu Konten und Finanzierung. Deutschland und Schweiz: die nummerierte Liste wie bisher.
      const liste = land === "ANDERES"
        ? `So arbeiten wir:\n${vier.schritte[0].titel}: ${vier.schritte[0].text}\nFür Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.\n\n`
        : `So arbeiten wir:\n${vier.schritte.map((x, i) => `${i + 1}. ${x.titel}: ${x.text}`).join("\n")}`;
      // E-556 Runde 2 (Fund K16, Teil N1a): Österreich/unbekannt hat nur EINEN Schritt, und der steht schon in POSITIONIERUNG-AT — die
      // Liste mit nur „1.“ entfällt dort. Runde 3 (Fund T2-10), vorher → nachher: Die Prüfung ließ noch BEIDE Stände durch (mit und ohne
      // Liste), weil K16 erst gebaut wurde → jetzt streng: Österreich/unbekannt ohne „So arbeiten wir“.
      pruefe(vorsichtig ? !/So arbeiten wir:/.test(t) : t.includes(liste), "Kaltakquise: „So arbeiten wir“ = vierSchritte für das Land, nummeriert — Österreich/unbekannt ohne die Liste (K16, streng seit T2-10), ein anderes Land nur Platz 1 und „Für Ihren Wohnsitz …“ (K2-5)", fall);
      pruefe(land !== "ANDERES" || (!/^\d\. /m.test(t) && vier.schritte.slice(1).every((x) => !t.includes(`${x.titel}: `) && !t.includes(x.text))), "Kaltakquise, anderes Land: kein Schritt „Konten — Karten“, „Finanzierung“ oder „Umschuldung“ (K2-5)", fall);
      pruefe(land === "DE" ? t.includes(S.satz("S2")) && t.includes(S.satz("S11"))
        : !t.includes(S.satz("S2")) && !t.includes(S.satz("S11")) && (t.includes(S.weitererSatz("KONTO-CH")) === (land === "CH" || land === "ANDERES")),
        "Kaltakquise: S2 und S11 nur Deutschland; Schweiz und ein anderes Land mit KONTO-CH, Österreich/unbekannt ohne jeden Konto-Satz (K2-5)", fall);
      pruefe(vorsichtig ? t.includes(S.weitererSatz("HONORAR-AT")) && !t.includes(S.satz("S12")) : t.includes(`${S.satz("S12")} ${ZAHLUNG}`),
        "Kaltakquise: Honorar — DE/CH/ANDERES S12 mit dem Zahlungssatz, Österreich/unbekannt HONORAR-AT", fall);
      pruefe(!t.includes(S.weitererSatz("ZAHLUNG")) && !/kein abo|keine abbuchung/i.test(t), "Kaltakquise: Zahlung nur mit dem ersten Satz (ohne „Kein Abo, keine Abbuchung“, Bauplan Regel 1)", fall);
      pruefe(t.includes(`${S7}\n${FRIST}`) === dach, "Kaltakquise: Geld zurück (S7 + Frist-Zeile) genau bei Deutschland und Schweiz", fall);
      pruefe(t.includes(`Wenn Sie lieber erst Fragen klären: Antworten Sie auf diese E-Mail oder vereinbaren Sie ein Gespräch:\n${GLOBAL_GESPRAECH_URL}`), "Kaltakquise: das Gespräch als Weg für alle", fall);
      // E-556 Runde 2 (Fund K16, Teil N1a): ein anderes Land bekommt S10 statt des DACH-Steuersatzes GLOBAL_PFLICHTHINWEIS.de[0].
      // Runde 3 (Fund T2-10), vorher → nachher: beide Stände galten → streng: anderes Land nur S10, nie der DACH-Satz.
      const steuer = land === "ANDERES" ? (t.includes(S.satz("S10")) && !t.includes(GLOBAL_PFLICHTHINWEIS.de[0])) : t.includes(GLOBAL_PFLICHTHINWEIS.de[0]);
      pruefe(t.includes(`Was Sie wissen sollten:\n- ${S.beleg("eigentum")}`) && steuer && t.includes(GLOBAL_PFLICHTHINWEIS.de[1]),
        "Kaltakquise: Eigentum und die zwei Pflichthinweise (Steuerpflicht, Meldepflicht; anderes Land: S10 statt des DACH-Satzes, Fund K16)", fall);
    }
  }
  sammelAus(nI);
  // Der Einstieg passt zum Anruf (E-476) — unverändert.
  const e = globalInfoMail({ firma: "B GmbH", agentName: "P", art: "erreicht", land: "DE" });
  const ne = globalInfoMail({ firma: "B GmbH", agentName: "P", art: "nicht_erreicht", land: "DE" });
  const u = globalInfoMail({ firma: "B GmbH", agentName: "P", art: "neutral", land: "DE" });
  ok(e.text.includes("danke für das Gespräch eben") && e.betreff.includes("die Unterlagen zu unserem Gespräch"), "erreicht: „danke für das Gespräch eben“");
  ok(ne.text.includes("ich habe heute versucht, Sie zu erreichen") && !ne.text.includes("danke für das Gespräch"), "nicht erreicht: ehrlich, kein Dank für ein Gespräch, das nie war");
  ok(!u.text.includes("danke für das Gespräch") && !u.text.includes("versucht") && u.betreff.includes("in Kürze, worum es geht"), "ohne Anruf: neutral");
  const alt = globalInfoMail({ firma: "X", agentName: "Y" });
  ok(alt.text.startsWith("Guten Tag,\n\ndanke für das Gespräch eben."), "alter Aufruf ohne „art“: unverändert „erreicht“, neutrale Anrede");
  ok(alt.text.includes(S.weitererSatz("POSITIONIERUNG-AT")) && !AT_WAND.test(alt.text) && !alt.text.includes(V.honorarrechnerUrl()),
    "alter Aufruf ohne „land“: die vorsichtige Fassung wie Österreich (kein Betrag, keine Finanzierung, kein Honorarrechner)");
  // Wer das Erstgespräch führt — dieselbe Namensregel wie W/N (gespraechspersonFuerText), nie ein Platzhalter oder eine Adresse.
  const LAGEN: [{ justin: boolean; name: string | null }, string][] = [
    [{ justin: true, name: null }, "unser Gründer Justin Schwarzott"], [{ justin: false, name: "Erika Beispiel" }, "Erika Beispiel aus unserem Team"],
    [{ justin: false, name: "  Erika   Beispiel " }, "Erika Beispiel aus unserem Team"], [{ justin: false, name: "Justin Schwarzott" }, "unser Gründer Justin Schwarzott"],
    [{ justin: false, name: null }, "ein Mitglied unseres Teams"], [{ justin: false, name: "erika@muster.example" }, "ein Mitglied unseres Teams"],
    [{ justin: false, name: "Erika 2" }, "ein Mitglied unseres Teams"], [{ justin: false, name: "{vorname}" }, "ein Mitglied unseres Teams"],
    [{ justin: false, name: "[NAME]" }, "ein Mitglied unseres Teams"], [{ justin: false, name: "E" }, "ein Mitglied unseres Teams"],
  ];
  for (const [lage, soll] of LAGEN) {
    const gm = V.infoMailGespraechMit(lage);
    pruefe(gm === soll, "infoMailGespraechMit: Justin → „unser Gründer …“, Name → „… aus unserem Team“, sonst „ein Mitglied unseres Teams“", `${JSON.stringify(lage)} → ${gm}`);
    const lt = globalInfoMail({ firma: "B GmbH", agentName: "P", art: "neutral", land: "DE", lead: { link: ILINK, gespraechMit: gm } }).text;
    pruefe(lt.includes(`Ihr Erstgespräch führt ${soll}: kostenfrei`) && T.platzhalterWache(lt).length === 0, "Lead-Info-Mail nennt genau diese Person, ohne Lücke", `${JSON.stringify(lage)}`);
  }
  sammelAus(LAGEN.length);
  ok(globalInfoMail({ firma: "B GmbH", agentName: "P", land: "DE", lead: { link: ILINK, gespraechMit: "  " } }).text.includes("Ihr Erstgespräch führt ein Mitglied unseres Teams: kostenfrei"),
    "Lead-Info-Mail mit leerer Gesprächsperson: „ein Mitglied unseres Teams“ (nie „führt :“)");
}

abschnitt("A18 Die Mail im Gmail-Stil: Link, echte Unterschrift, Abmelde-Satz, Pflichtangaben");
{
  const m = W();
  const html = await LP.leadMailHtml(m, "<div>Justin Schwarzott<br>Gründer</div>");
  ok(html.includes(`<a href="${LINK.url}">${LINK.anzeige}</a>`), "Link mit lesbarer Anzeige (ohne https://)");
  ok(html.includes('class="gmail_signature"') && html.includes("Justin Schwarzott<br>Gründer"), "Unterschrift im Gmail-Rahmen — wie von Hand geschrieben");
  ok(html.includes(T.LEAD_FUSS_SATZ.de.replace(/„/g, "„")) && html.includes("Impressum") && html.includes("Datenschutz"), "Abmelde-Satz und Pflichtangaben im Fuß");
  const text = await LP.leadMailText(m, "Justin Schwarzott\nGründer");
  ok(text.includes("\n-- \nJustin Schwarzott\nGründer") && text.includes(T.LEAD_FUSS_SATZ.de) && text.includes("Impressum: "), "Text-Teil: Unterschrift, Abmelde-Satz, Impressum");
  const textEn = await LP.leadMailText(W({ sprache: "en" }), "Justin Schwarzott");
  const htmlEn = await LP.leadMailHtml(W({ sprache: "en" }), "");
  ok(textEn.includes(`${FIAON_FIRMA.register} No. ${FIAON_FIRMA.companyNo}`) && textEn.includes("Legal notice: ") && textEn.includes("Privacy: ") && !textEn.includes("Impressum") && htmlEn.includes(">Legal notice<"), "britische Mail: Fuß auf Englisch (Legal notice, Privacy, No.)");
  const boes = W({ name: "<b>Max</b> Mustermann" });
  ok(!(await LP.leadMailHtml(boes, "")).includes("<b>Max</b>"), "Name wird im HTML entschärft");
}

abschnitt("A19 Quelltext-Wände");
{
  const post = lies("server/lib/fiaon-global-lead-post.ts");
  const termin = lies("server/lib/fiaon-global-termin.ts");
  const annehmen = termin.split("export async function globalAnfrageAnnehmen(")[1]?.split("\n}\n")[0] ?? "";
  ok(annehmen.length > 500 && !/CREATE TABLE|ALTER TABLE|leadPostSchema\(|leadWegSchema\(/.test(annehmen), "Eingang (globalAnfrageAnnehmen): keine Tabellen-Anweisung — er wartet auf nichts Neues");
  ok(annehmen.indexOf("status = 'privat'") > 0 && annehmen.indexOf("status = 'privat'") < annehmen.indexOf("globalLeadAufnehmen"), "Privat-Weg: Stand „privat“ VOR dem Firmen-Lead (der dann gar nicht entsteht)");
  ok(/if \(!privatWeg\) try \{\s*const \{ globalLeadAufnehmen \}/.test(annehmen), "Privat-Weg: kein Firmen-Lead");
  ok(!/from ["'][^"']*aras|arasAnruf|fiaon-aras/i.test(post), "Lead-Mails: kein ARAS, nie");
  ok(/function versandErlaubt\(\): boolean \{ return CRONS_AN \|\| !!attrappe; \}/.test(post), "nur im Betrieb (CRONS_AN) oder über die Prüfstand-Attrappe");
  ok(post.includes("export const LEAD_POSTFACH = \"js@fiaon.com\""), "Postfach js@");
  ok(/UPDATE fiaon_lead_weg SET willkommen_laeuft = NOW\(\)[\s\S]{0,300}willkommen_laeuft IS NULL/.test(post), "Willkommen atomar beansprucht (zwei Läufe → eine Mail)");
  const weg = lies("server/lib/fiaon-lead-weg.ts");
  ok((weg.split("export async function globalLeadAbsender(")[1] ?? "").slice(0, 2500).includes("'privat'") && (weg.split("export async function offeneAnfrageFuer(")[1] ?? "").slice(0, 900).includes("'privat'"), "Mara-Weiche 0c und Buchungs-Zuordnung lassen den Privat-Weg aus");
  ok(/fiaon_lead_weg/.test(lies("server/lib/fiaon-radar-faden.ts")), "Radar-Postlauf überspringt die Fäden der Lead-Mails (keine Doppelbearbeitung in js@)");
  const routes = lies("server/routes.ts"), crons = lies("server/lib/fiaon-crons.ts");
  ok(/tageslauf\('lead_post'/.test(routes) && /tageslauf\('lead_nachfass'/.test(routes), "Läufe lead_post und lead_nachfass sind registriert");
  ok(/lead_post:\s*\{/.test(crons) && /lead_nachfass:\s*\{/.test(crons) && /VERKAUFSLAEUFE[\s\S]*?\n  lead_nachfass: \(e\) =>/.test(crons), "LAUF_FOLGEN kennt beide, der Wächter der Verkaufsläufe den Nachfass");
  const skript = lies("scripts/lead-willkommen-entwuerfe.ts");
  ok(skript.includes("neueMailEntwurf(") && !/neueMailSendenMitFaden|antwortSenden\(|mailDirektSenden|eigeneMailSenden|\.senden\(/.test(skript), "Entwurf-Skript: nur Entwürfe, kein Sende-Aufruf");
  ok(skript.includes("default_transaction_read_only") && skript.includes("JUSTIN_GO"), "Entwurf-Skript: Produktion nur lesend, Entwürfe nur mit Justins Wort");
  const motor = lies("server/mail/motor.ts");
  ok(/replyTo: mail\.antwortAn \?\? mail\.absender/.test(motor), "Motor: Reply-To aus antwortAnFuer");
  const reg = lies("server/make-events-registry.ts"), mw = lies("server/make-webhook.ts"), ev = lies("server/lib/fiaon-mail-events.ts");
  for (const e of ["global_lead_willkommen", "global_lead_nachfass", "global_info"]) ok(reg.includes(`type: "${e}"`) && mw.includes(`"${e}"`) && ev.includes(e), `${e}: im Register, im Ereignis-Typ, im Mailwerk`);
  const firmen = lies("server/routes/fiaon-firmen.ts");
  ok(/infoMailUrteil\(/.test(firmen) && /infoMailVermerken\(/.test(firmen) && /vonName: "FIAON Global"/.test(firmen), "Info-Mail-Route: Urteil, Vermerk, Absendername FIAON Global");
  ok(!/kein_interesse\b[^\n]*\|\|[^\n]*keineMailsGewuenscht/.test(post) || post.includes('vorab === "kein_interesse" || keineMailsGewuenscht(kern)'), "Abmeldung: Radar-Regel ODER der eindeutige Lead-Satz");
}

abschnitt("A20 E-487 (09.11.2026): Maras WhatsApp-Link auch in N1–N3; das Willkommen hängt nie mehr still");
{
  const MB = await import("../shared/fiaon-mara-business");
  const nr = "4915100000000", kennung = "AbCdEfGh23";
  const WAM = new Date("2026-11-05T09:30:00Z");
  const N = (stufe: 1 | 2 | 3, over: Record<string, unknown> = {}) => T.nachfassText(stufe, {
    sprache: "de", name: "Max Mustermann", link: LINK, willkommenAm: WAM, jetzt: new Date("2026-11-06T09:30:00Z"),
    anrufVersuch: null, angaben: "antworten", firma: "Muster Logistik GmbH", ...over,
  } as any);
  for (const sprache of ["de", "en"] as const) {
    const url = MB.waGlobalLink(nr, kennung, sprache)!;
    for (const stufe of [1, 2, 3] as const) {
      const m = N(stufe, { sprache, whatsapp: { url } });
      const k = klar(m);
      const block = m.bloecke.find((b: any) => b.art === "link" && b.url === url) as any;
      pruefe(!!block && k.includes(url), "N mit WhatsApp-Block enthält Maras Link", `N${stufe} ${sprache}`);
      pruefe(block?.anzeige === (sprache === "en" ? "Message Mara on WhatsApp" : "Mara auf WhatsApp schreiben"), "Anzeige wie in W („Mara auf WhatsApp schreiben“)", `N${stufe} ${sprache}`);
      const funde = await LP.leadMailPruefen(m, { maraNummer: nr });
      pruefe(funde.length === 0, "die Wand-Ausnahme aus d395d8cf (eigenerWaSatz) gilt auch im Nachfass — kein Fund", `N${stufe} ${sprache}: ${funde.join("; ")}`);
      pruefe((k.match(/[–—]/g) ?? []).length <= 1, "höchstens ein Gedankenstrich (die WhatsApp-Zeile bringt keinen)", `N${stufe} ${sprache}`);
      pruefe(T.platzhalterWache(k).length === 0, "Platzhalter-Wache still", `N${stufe} ${sprache}`);
      pruefe(sprache !== "de" || !/\b(du|dich|dir|dein\w*)\b/i.test(k), "Sie-Form", `N${stufe} ${sprache}`);
      const fremd = N(stufe, { sprache, whatsapp: { url: MB.waGlobalLink("4915199999999", kennung, sprache)! } });
      pruefe((await LP.leadMailPruefen(fremd, { maraNummer: nr })).some((f: string) => /fremde Adresse/.test(f)), "ein Link zu einer anderen Nummer bleibt eine fremde Adresse", `N${stufe} ${sprache}`);
      pruefe((await LP.leadMailPruefen(m, { maraNummer: null })).length > 0, "ohne bekannte Mara-Nummer bleibt die Wand streng", `N${stufe} ${sprache}`);
    }
  }
  sammelAus(6);
  const n1 = klar(N(1, { whatsapp: { url: MB.waGlobalLink(nr, kennung, "de")! } }));
  ok(n1.includes("Lieber schriftlich? Schreiben Sie meiner digitalen Assistentin Mara auf WhatsApp:"), "N1: „Lieber schriftlich?“ wie in W");
  const n3 = N(3, { whatsapp: { url: MB.waGlobalLink(nr, kennung, "de")! } });
  const i3 = n3.bloecke.findIndex((b: any) => b.art === "link" && /wa\.me/.test(b.url));
  ok(i3 > 0 && i3 === n3.bloecke.length - 2 && /Auch auf WhatsApp erreichen Sie meine digitale Assistentin Mara:/.test(klar(n3)), "N3: die WhatsApp-Zeile vor dem Gruß „viel Erfolg“");
  for (const stufe of [1, 2, 3] as const) ok(!klar(N(stufe)).includes("wa.me") && !klar(N(stufe)).includes("WhatsApp"), `N${stufe} ohne Link (Mara Business aus): Wortlaut wie bisher`);
  const lage = { ...LP.musterLage("de"), weg: { code: null, codeBis: null, willkommenAm: WAM, willkommenStatus: "gesendet", willkommenVersuche: 1, willkommenLaeuft: null, gmailFaden: "f", gmailErsteId: "f", nachfassStufe: 0, nachfassAm: null, nachfassFaellig: null, nachfassLaeuft: null, stoppAm: null, stoppGrund: null, abgemeldetAm: null, antwortAm: null } };
  ok(klar(LP.nachfassFuer(1, lage as any, LINK, new Date("2026-11-06T09:30:00Z"), { whatsapp: { url: MB.waGlobalLink(nr, kennung, "de")! } })).includes("wa.me/4915100000000"), "nachfassFuer reicht Maras Link durch");

  // Das Willkommen hängt nie mehr still (Befund 05.–09.11.: 0 Willkommens-Mails, kein Alarm).
  const post = lies("server/lib/fiaon-global-lead-post.ts");
  const fehler = post.split("async function willkommenFehler(")[1]?.split("\n}\n")[0] ?? "";
  ok(/willkommen_versuche = willkommen_versuche \+ CASE WHEN \$\{wand\} THEN 1 ELSE 0 END/.test(fehler) && /if \(wand \|\| versuche >= 3\)/.test(fehler) && /alarmMelden\("lead-takt:lead-mail"/.test(fehler), "ein Fund der Wand zählt einen Versuch und meldet SOFORT (wie beim Nachfass)");
  ok(/willkommenFehler\(anfrageId, `Wand: \$\{funde\.join\("; "\)\}`, lauf, "wand"\)/.test(post), "W: die Wand ruft willkommenFehler mit „wand“");
  const laufW = post.split("export async function leadPostLauf(")[1]?.split("\n}\n")[0] ?? "";
  const laufCode = laufW.split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
  ok(!/ORDER BY a\.id LIMIT 5/.test(laufCode) && /ORDER BY COALESCE\(w\.updated_at, a\.created_at\) ASC, a\.id ASC LIMIT \$\{WILLKOMMEN_KANDIDATEN\}/.test(laufW), "Kandidaten: nach COALESCE(updated_at, Eingang), nicht mehr „ORDER BY a.id LIMIT 5“ (fünf kaputte Zeilen sperrten alle)");
  ok(/NOT \(w\.willkommen_status = 'fehler' AND w\.updated_at > \$\{jetzt\}::timestamptz - \$\{WILLKOMMEN_PAUSE_MIN\}::int \* INTERVAL '1 minute'\)/.test(laufW), "eine Zeile mit „fehler“ macht 30 Minuten Pause statt alle 2 Minuten vorn zu stehen");
  gleich(LP.WILLKOMMEN_PAUSE_MIN, 30, "Pause 30 Minuten");
  ok(LP.WILLKOMMEN_KANDIDATEN >= 20, `höheres Limit (${LP.WILLKOMMEN_KANDIDATEN}, vorher 5)`);
  ok(laufW.indexOf("willkommenMitTerminAuslassen(lauf)") > 0 && laufW.indexOf("willkommenMitTerminAuslassen(lauf)") < laufW.indexOf("const kandidaten"), "Anfragen mit Termin bleiben nicht als „fehler“ stehen — vor den Kandidaten aufgeräumt");
  const termin = post.split("async function willkommenMitTerminAuslassen(")[1]?.split("\n}\n")[0] ?? "";
  ok(/willkommen_status = 'ausgelassen', willkommen_grund = \$\{STOPP_TEXT\.termin\}/.test(termin) && /IN \('', 'fehler', 'wartet'\)/.test(termin) && /COALESCE\(a\.status, ''\) = 'termin' OR EXISTS \(SELECT 1 FROM fiaon_lead_gespraech g WHERE g\.anfrage_id = a\.id\)/.test(termin), "… „ausgelassen“ mit dem Grund „hat ein Gespräch (Termin)“ — nie eine gesendete Zeile");
  ok(/whatsapp: await maraWhatsappLink\(link\.url, lage\.sprache\)/.test(post.split("export async function nachfassSenden(")[1] ?? ""), "N1–N3 im Betrieb: mit Maras WhatsApp-Link (wie W)");
}

abschnitt("A21 E-554 (08.12.2026): Willkommen und Nachfass mit Gesprächsperson — bei Justin byte-gleich wie vorher");
{
  // Erfundene Person (Repo öffentlich). Der echte Name kommt im Betrieb aus „Gespräche führt“ (fiaon_agents.name).
  const GP = "Erika Beispiel";
  const nr = "4915100000000";
  const MB = await import("../shared/fiaon-mara-business");
  const WA = { url: MB.waGlobalLink(nr, "AbCdEfGh23", "de")! };
  const WAE = { url: MB.waGlobalLink(nr, "AbCdEfGh23", "en")! };
  // Nachbesserung: dazu der Fall „Anrufer = Gesprächsperson“ (Vorgabe „zuständige Person“) und „persönlich“ mit Namen.
  const RUFE = [RUF, { kollege: "Erika Muster", weiblich: true, art: "ab" as const, abTag: new Date("2026-11-06T09:00:00Z") }, { kollege: null, art: "persoenlich" as const }, { kollege: "Daniel Beispiel", art: "versucht" as const },
    { kollege: GP, weiblich: true, art: "heute" as const }, { kollege: "Daniel Beispiel", weiblich: false, art: "persoenlich" as const }];
  const ANT = ["vorhaben_3", "kapitalrahmen_ziel_2", "wann_starten_1"].map(A);
  const N = (stufe: 1 | 2 | 3, over: Record<string, unknown> = {}) => T.nachfassText(stufe, {
    sprache: "de", name: "Max Mustermann", link: LINK, willkommenAm: new Date("2026-11-05T09:30:00Z"), jetzt: new Date("2026-11-06T09:30:00Z"),
    anrufVersuch: null, angaben: "antworten", firma: "Muster Logistik GmbH", ...over,
  } as any);
  const UNBRAUCHBAR = [null, undefined, "", "  ", "E", "erika@muster.example", "Erika 2", "<b>Erika</b>", "{vorname}", "[NAME]", "fiaon.com/g/x", "a".repeat(61)];
  const OHNE_ICH = /mit mir|with me|sage ich Ihnen|I will tell you|gehe ich im Gespräch|I will go into|zeige ich Ihnen|I show you|habe ich schon|I already have|meine Zeiten|my times|Sie erzählen mir|You tell me|Ich sage Ihnen|I tell you/i;
  const E510 = /Festpreis|fixed price|\bbis zu\b|\bup to\b|garantiert|guaranteed|unverbindlich|no obligation|keine Zusage|Beratung|consultation|entscheidet|decides/i;
  // Nachbesserung (Gegenprüfung): kein „Paket“ (E-510: ein Produkt), „kostenfrei“ statt „kostenlos“ (Leitfaden Nr. 37), kein „ehrlich“
  // (Nr. 70), kein „book“ (Nr. 44/49), kein Komma zwischen zwei englischen Hauptsätzen („here, your details“).
  const HAUS = /Ihr Paket|your package|kostenlos|ehrlich|honestly|\bbook\b|here, your details|liegen schon vor|liegt schon vor/i;
  const striche = (t: string) => (t.match(/[–—]/g) ?? []).length;
  let nW = 0, nN = 0;
  for (const sprache of ["de", "en"] as const) for (const kanal of ["meta", "website"] as const) for (const ruf of RUFE)
  for (const kalenderLeer of [false, true]) for (const wunschzeit of [null, "vormittags"]) for (const mitNachricht of [false, true])
  for (const extra of [{}, { bestandskunde: true }, { oesterreich: true }, { empfehler: { name: "Eva Muster", nachname: "Muster", anrede: "Frau" } }, { whatsapp: sprache === "en" ? WAE : WA }, { link: { ...LINK, vorausgefuellt: false } }, { eingangAm: new Date(JETZT.getTime() - 30 * 3_600_000) }, { paketName: "Paket Start (Muster)" }]) {
    nW++;
    const basis = { sprache, kanal, ruf, kalenderLeer, wunschzeit, mitNachricht, antworten: kanal === "meta" ? ANT : [], ...extra };
    const fall = `W ${sprache} ${kanal} ${ruf.art} leer=${kalenderLeer} wz=${!!wunschzeit} ${Object.keys(extra).join("+") || "–"}`;
    const ohne = JSON.stringify(W(basis));
    for (const g of UNBRAUCHBAR) pruefe(JSON.stringify(W({ ...basis, gespraechsperson: g })) === ohne, "ohne brauchbare Gesprächsperson: W byte-gleich wie vor E-554", `${fall} „${String(g)}“`);
    const m = W({ ...basis, gespraechsperson: GP });
    const k = klar(m);
    const funde = await LP.leadMailPruefen(m, { maraNummer: nr });
    pruefe(funde.length === 0, "W mit Gesprächsperson: die Wand bleibt still (Wortwand, Global-Regeln, Bank-Satz, Zahl, Sie-Form, Link-Wand)", `${fall}: ${funde.join("; ")}`);
    pruefe(k.includes(GP), "W nennt die Gesprächsperson", fall);
    pruefe(sprache === "en" ? k.includes(`Your initial call will be with ${GP} from our team`) : k.includes(`Ihr Erstgespräch führt ${GP} aus unserem Team`), "W: „Ihr Erstgespräch führt … aus unserem Team“", fall);
    pruefe(!OHNE_ICH.test(k), "W mit Gesprächsperson: kein „mit mir“, kein „ich“ im Gespräch", `${fall}: ${(OHNE_ICH.exec(k) ?? [""])[0]}`);
    pruefe(!E510.test(k), "W mit Gesprächsperson: Wortwand E-510 (kein „bis zu“, „Festpreis“, „garantiert“, „Beratung“, „no obligation“ …)", `${fall}: ${(E510.exec(k) ?? [""])[0]}`);
    pruefe(!HAUS.test(k), "W mit Gesprächsperson: Hauswortlaut (kein „Paket“, „kostenlos“, „ehrlich“, „book“, kein Komma zwischen Hauptsätzen)", `${fall}: ${(HAUS.exec(k) ?? [""])[0]}`);
    pruefe(sprache === "en" ? k.includes("around thirty minutes") : k.includes("kostenfrei, etwa dreißig Minuten"), "W: „kostenfrei, etwa dreißig Minuten“ wie die Website", fall);
    pruefe((k.match(sprache === "en" ? /free of charge/g : /kostenfrei/g) ?? []).length === 1, "W: „kostenfrei“ genau einmal (der Folgesatz 3/4 entfällt)", fall);
    pruefe(!k.includes(`Kollegin ${GP}`) && !k.includes(`Kollege ${GP}`) && !k.includes(`colleague ${GP}`), "W: ist der Anrufer die Gesprächsperson, steht nur ihr Name (kein „mein Kollege …“)", fall);
    const kollegeRuft = ruf.kollege && ruf.kollege !== GP && ruf.art !== "versucht";
    if (kollegeRuft && !kalenderLeer) {
      pruefe(sprache === "en" ? /to arrange your initial call\./.test(k) : /und vereinbart (mit Ihnen den Termin für das Erstgespräch|Ihr Erstgespräch)\./.test(k),
        "W: der Kollege ruft an, um das Erstgespräch zu vereinbaren (kein Rätsel, ob sein Anruf schon das Erstgespräch ist)", fall);
    }
    pruefe(striche(k) <= striche(klar(JSON.parse(ohne))), "W mit Gesprächsperson: kein zusätzlicher Gedankenstrich", fall);
    pruefe(m.betreff === LEAD_BETREFF_W(sprache) && m.gruss === T.LEAD_GRUSS[sprache] && m.fussSatz === T.LEAD_FUSS_SATZ[sprache], "W: Betreff, Gruß, Abmelde-Satz unverändert (Justins Stimme, js@)", fall);
  }
  for (const sprache of ["de", "en"] as const) for (const stufe of [1, 2, 3] as const) for (const kalenderLeer of [false, true])
  for (const angaben of ["antworten", "nachricht", null] as const) for (const anrufVersuch of [null, { am: new Date("2026-11-05T13:00:00Z"), kollege: "Daniel Beispiel", weiblich: false }])
  for (const extra of [{}, { whatsapp: sprache === "en" ? WAE : WA }, { empfehlung: true }, { firma: null }]) {
    nN++;
    const basis = { sprache, kalenderLeer, angaben, anrufVersuch, ...extra };
    const fall = `N${stufe} ${sprache} leer=${kalenderLeer} ${angaben} versuch=${!!anrufVersuch} ${Object.keys(extra).join("+") || "–"}`;
    const ohne = JSON.stringify(N(stufe, basis));
    for (const g of UNBRAUCHBAR) pruefe(JSON.stringify(N(stufe, { ...basis, gespraechsperson: g })) === ohne, "ohne brauchbare Gesprächsperson: N byte-gleich wie vor E-554", `${fall} „${String(g)}“`);
    const m = N(stufe, { ...basis, gespraechsperson: GP });
    const k = klar(m);
    const funde = await LP.leadMailPruefen(m, { maraNummer: nr });
    pruefe(funde.length === 0, "N mit Gesprächsperson: die Wand bleibt still", `${fall}: ${funde.join("; ")}`);
    if (stufe === 3) { pruefe(JSON.stringify(m) === ohne, "N3 (letzte Mail, ohne Gesprächs-Satz) bleibt mit Gesprächsperson gleich", fall); continue; }
    pruefe(k.includes(GP), "N1/N2 nennen die Gesprächsperson", fall);
    pruefe(!OHNE_ICH.test(k), "N1/N2 mit Gesprächsperson: kein „mit mir“, kein „ich zeige/sage“, kein „meine Zeiten“", `${fall}: ${(OHNE_ICH.exec(k) ?? [""])[0]}`);
    pruefe(!E510.test(k), "N1/N2 mit Gesprächsperson: Wortwand E-510 (auch kein „Festpreis“)", `${fall}: ${(E510.exec(k) ?? [""])[0]}`);
    pruefe(!HAUS.test(k), "N1/N2 mit Gesprächsperson: Hauswortlaut (kein „Paket“, „kostenlos“, „ehrlich“; „liegen uns schon vor“)", `${fall}: ${(HAUS.exec(k) ?? [""])[0]}`);
    pruefe(striche(k) <= striche(klar(JSON.parse(ohne))), "N mit Gesprächsperson: kein zusätzlicher Gedankenstrich", fall);
  }
  sammelAus(nW + nN);
  {
    const kw = klar(W({ gespraechsperson: GP }));
    ok(kw.includes("Ihr Erstgespräch führt Erika Beispiel aus unserem Team: kostenfrei, etwa dreißig Minuten, am Telefon, auf Deutsch. Danach wissen Sie, ob eine US-Gesellschaft zu Ihrem Vorhaben passt, wie der Ablauf ist und was es kostet."), "W mit Gesprächsperson: der Satz zum Erstgespräch im Wortlaut");
    ok(kw.includes("ruft Sie mein Kollege Daniel Beispiel heute noch kurz an und vereinbart mit Ihnen den Termin für das Erstgespräch."), "W: wozu der Kollege anruft");
    const kgl = klar(W({ gespraechsperson: GP, ruf: { kollege: GP, weiblich: true, art: "heute" } }));
    ok(kgl.includes("ruft Sie Erika Beispiel heute noch kurz an.") && !/Kollegin Erika/.test(kgl), "W: Anrufer = Gesprächsperson → nur ihr Name, ohne „vereinbart“");
    const ke = klar(W({ gespraechsperson: GP, sprache: "en" }));
    ok(ke.includes("You can choose a time for the call here; your details are already filled in:") && ke.includes("Afterwards, you will know whether a US company suits your plans"), "W englisch: Semikolon, „Afterwards, you will know“");
    const kwz = klar(W({ gespraechsperson: GP, kanal: "website", wunschzeit: "vormittags", antworten: [] }));
    ok(kwz.includes("Mein Kollege Daniel Beispiel meldet sich dann bei Ihnen und vereinbart Ihr Erstgespräch.") && kwz.includes("Lieber gleich einen festen Termin für das Erstgespräch?"), "W Wunschzeit: der Rückruf vereinbart das Erstgespräch");
    const kn2 = klar(N(2, { gespraechsperson: GP }));
    ok(kn2.includes("(Ihre Angaben aus dem Formular liegen uns schon vor).") && kn2.includes("2. Sie erfahren, ob eine US-Gesellschaft dazu passt") && kn2.includes("bis zur Unterschrift bei der Bank und was es kostet.") && kn2.includes("Dreißig Minuten, kostenfrei, am Telefon:"), "N2 mit Gesprächsperson im Wortlaut (kein „Paket“, kein „ehrlich“, „kostenfrei“)");
    const k34 = klar(W({ gespraechsperson: GP, antworten: ["vorhaben_3", "kapitalrahmen_ziel_2", "wann_starten_3"].map(A) }));
    const k34o = klar(W({ antworten: ["vorhaben_3", "kapitalrahmen_ziel_2", "wann_starten_3"].map(A) }));
    // E-556 Runde 2 (08.12.2026): vorher blieb der Folgesatz 3/4 bei Justin (dann stand „kostenfrei“ doppelt) → nachher entfällt er auch
    // dort, weil Justins Gesprächs-Satz schon „Im kostenfreien Gespräch …“ sagt.
    ok(!k34o.includes("Das erste Gespräch ist kostenfrei.") && !k34.includes("Das erste Gespräch ist kostenfrei.")
      && (k34o.match(/kostenfrei/g) ?? []).length === 1 && (k34.match(/kostenfrei/g) ?? []).length === 1, "W Start 3/4: der Folgesatz entfällt bei Justin und mit Gesprächsperson — „kostenfrei“ genau einmal");
  }
  gleich(T.gespraechspersonFuerText("  Erika   Beispiel "), "Erika Beispiel", "gespraechspersonFuerText: Leerzeichen geglättet");
  gleich(T.gespraechspersonFuerText("Zoë O’Neill-Brandt"), "Zoë O’Neill-Brandt", "gespraechspersonFuerText: Umlaute, Apostroph, Bindestrich");
  ok(UNBRAUCHBAR.every((g) => T.gespraechspersonFuerText(g) === null), "gespraechspersonFuerText: Adresse, Ziffer, Klammer, Platzhalter, zu kurz/lang → null (dann wie vor E-554)");

  const post = lies("server/lib/fiaon-global-lead-post.ts");
  const termin = lies("server/lib/fiaon-global-termin.ts");
  const ohneKommentar = (t: string) => t.split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
  const willk = ohneKommentar(post.split("export async function willkommenSenden(")[1]?.split("\n}\n")[0] ?? "");
  const nach = ohneKommentar(post.split("export async function nachfassSenden(")[1]?.split("\n}\n")[0] ?? "");
  const lage = post.split("export async function gespraechsLageLesen(")[1]?.split("\n}\n")[0] ?? "";
  ok(!/justinFuehrt\(\)/.test(post), "die alte Sperre justinFuehrt() ist weg");
  ok(/globalKalenderPerson\(\)/.test(lage) && /modus === "justin"/.test(lage) && /gespraechspersonFuerText\(k\.person\?\.name\)/.test(lage), "Gesprächsperson = globalKalenderPerson().person.name (Justin = modus „justin“)");
  ok(/k\.modus === "justin" \|\| \(k\.person && k\.person\.id === k\.gruenderId\)/.test(lage), "Ersatzperson = Justins Konto (Rückweg „zuständige Person“) → Justins Fassung, nie „Ihr Erstgespräch führt Justin … aus unserem Team“");
  ok(/ansprechpartner: person\.name/.test(termin) && /const kalender = await globalKalenderPerson\(\);[\s\S]{0,400}const person = kalender\.person;[\s\S]{0,200}verfuegbarkeitVon\(person\.id\)/.test(termin), "dieselbe Quelle wie die Terminbestätigung, und der Terminlink bucht in IHREM Kalender (globalAngebotLaden)");
  ok(/if \(!opt\.erzwingen && !gl\.justin && !gl\.name\) \{[\s\S]{0,200}willkommen_status = 'wartet', willkommen_grund = \$\{OHNE_GESPRAECHSPERSON\}[\s\S]{0,300}return \{ ergebnis: "wartet", grund: "gespraechsperson" \}/.test(willk)
    && !/willkommenAuslassen\(anfrageId, OHNE_GESPRAECHSPERSON/.test(willk)
    && /willkommenFuer\(lage, link, jetzt, \{ kalenderLeer: await kalenderLeer\(\), gespraechsperson \}\)/.test(willk), "W: ohne brauchbaren Namen WARTET es (nie für immer ausgelassen); sonst mit Gesprächsperson");
  const ohneText = /const OHNE_GESPRAECHSPERSON = "([^"]+)"/.exec(post)?.[1] ?? "";
  ok(ohneText.length > 0 && ohneText.length <= 100, `der Grund ohne Namen passt in Dossier-Satz und Lead-Wächter (≤ 100 Zeichen, ist ${ohneText.length})`);
  const abgl = ohneKommentar(post.split("async function willkommenAbgleichen(")[1]?.split("\n}\n")[0] ?? "");
  ok(/gespraechsLageLesen\(\)/.test(abgl) && /willkommenBuchen\(lage, fund, m, "\(nachgebucht aus dem Gesendet-Ordner\)", lauf, gp\)/.test(abgl), "Gesendet-Abgleich bucht mit Gesprächsperson (Cockpit-Zeile)");
  ok(/if \(!opt\.erzwingen && !gl\.justin && !gl\.name\) \{ await stoppSetzen\(lage, "gespraechsperson"/.test(nach) && /gespraechsperson \}\);/.test(nach), "N: Stopp nur noch ohne ermittelbare Person; sonst mit Gesprächsperson");
  ok(post.includes('const NACHHOL_MERKMAL = "führt gerade nicht Justin"') && post.includes("OHNE_GESPRAECHSPERSON = \"Die Gespräche führt gerade nicht Justin"), "Nachhol-Merkmal steht im alten und im neuen Grund");
  const nachhol = ohneKommentar(post.split("export async function willkommenNachholenGespraechsperson(")[1]?.split("\n}\n")[0] ?? "");
  ok(typeof LP.willkommenNachholenGespraechsperson === "function" && nachhol.length > 500, "willkommenNachholenGespraechsperson ist exportiert");
  ok(/const schreiben = opt\.schreiben === true;/.test(nachhol) && !/erzwingen/.test(nachhol) && /willkommenSenden\(anfrageId, \{ jetzt, lauf \}\)/.test(nachhol), "Nachholen: Trockenlauf als Vorgabe, nie „erzwingen“ — alle Regeln von willkommenSenden");
  ok(/willkommen_status = 'ausgelassen' AND willkommen_laeuft IS NULL\s+AND POSITION\(\$\{NACHHOL_MERKMAL\}/.test(nachhol), "Nachholen: die Markierung wird atomar gelöst (nur, wenn sie noch steht — nie ein zweites Willkommen)");
  ok(/AND a\.created_at >= \$\{seit\}/.test(nachhol) && !/updated_at >= \$\{seit\}/.test(nachhol), "Nachholen: das Zeitfenster zählt ab dem Eingang (ein Klick oder Nachtrag zieht keinen älteren Fall herein)");
  ok(/stopp_grund = 'gespraechsperson'/.test(nachhol) && /SET stopp_am = NULL, stopp_grund = NULL, nachfass_faellig = NOW\(\)/.test(nachhol), "Nachholen: der Stopp „gespraechsperson“ im Nachfass wird gelöst");
  const route = lies("server/routes/fiaon-lead-motor.ts");
  const karte = lies("client/src/components/admin/ChefLeadMotor.tsx");
  ok(/router\.post\("\/chef\/lead-motor\/lead-mails\/nachholen", wache,/.test(route) && /schreiben = req\.body\?\.schreiben === true/.test(route), "Route nachholen (Chef-Wache, Trockenlauf als Vorgabe)");
  ok(/Ausgelassene nachholen/.test(karte) && /nachholen\(true\)/.test(karte) && /window\.confirm\(`Jetzt nachholen\?/.test(karte), "Knopf im Lead-Motor: erst Trockenlauf, dann „Jetzt senden“ mit Rückfrage");
  ok(/Ausgelassene nachholen/.test(lies("client/src/pages/agent/rundgaenge.ts")) && !/Führt gerade nicht Justin die Gespräche, "\s*\+ "gehen keine Lead-Mails/.test(lies("client/src/pages/agent/rundgaenge.ts")), "Rundgang der Karte gezogen");
}

abschnitt("A22 E-556 (08.12.2026): Justins eigene Fassung (ohne Gesprächsperson) — kein Festpreis, kein Paket, kein „no obligation“, kein „kostenlos“");
{
  // Führt Justin die Gespräche selbst (keine brauchbare Gesprächsperson), schreiben W und N1–N3 in seiner Stimme („mit mir“).
  // E-556 zieht dort nur drei Stellen nach: N2 Zeile 3 („… und was es kostet.“), FOLGE_EN 3/4 („The initial call is free of
  // charge.“) und „kostenfrei“ statt „kostenlos“. Sonst bleibt sein Wortlaut — auch „ehrlich“ und der Partner-Satz in W (der
  // wartet, bis Justin bestätigt, welche Partner unter Vertrag sind; Bauplan Teil 8).
  // E-556 Runde 2 (08.12.2026): dazu der Folgesatz 3/4 auch bei Justin weg („kostenfrei“ nur einmal), kein alter Paketname mehr, die
  // Länder (A23). Diese Prüfungen laufen ohne `land` — das ist die Fassung für Deutschland.
  const VERBOTEN = /Festpreis|fixed price|Ihr Paket|your package|no obligation|kostenlos/i;
  const GP = "Erika Beispiel"; // erfunden (Repo öffentlich)
  const nr = "4915100000000";
  const MB = await import("../shared/fiaon-mara-business");
  const WA = { de: { url: MB.waGlobalLink(nr, "AbCdEfGh23", "de")! }, en: { url: MB.waGlobalLink(nr, "AbCdEfGh23", "en")! } };
  const reihe = (p: string, von: number, bis: number) => Array.from({ length: bis - von + 1 }, (_, i) => `${p}_${von + i}`);
  // Start 1–4 in beiden Meta-Formularen: Kapital (Vorhaben × Start) und US (Wofür × Gründung).
  const SETS: string[][] = [
    ...reihe("vorhaben", 1, 4).flatMap((v) => reihe("wann_starten", 1, 4).map((s) => [v, "kapitalrahmen_ziel_2", s])),
    ...reihe("wofuer", 1, 5).flatMap((w) => reihe("wann_gruenden", 1, 4).map((g) => [w, g, "rolle_1"])),
  ];
  const JUSTIN_SATZ = {
    de: "Im kostenfreien Gespräch (etwa 30 Minuten, am Telefon, auf Deutsch) sage ich Ihnen ehrlich, ob eine US-Gesellschaft zu Ihrem Vorhaben passt, wie der Ablauf ist und was es kostet.",
    en: "In a free call (around 30 minutes, by phone) I will tell you honestly whether a US company suits your plans, how the process works and what it costs.",
  } as const;
  const FREI_34 = { de: "Das erste Gespräch ist kostenfrei.", en: "The initial call is free of charge." } as const;
  const frei = (t: string, sprache: "de" | "en") => (t.match(sprache === "en" ? /\bfree\b/g : /kostenfrei/g) ?? []).length;
  const N2_Z3 = {
    de: "3. Passt es, zeige ich Ihnen den Ablauf Schritt für Schritt bis zur Unterschrift bei der Bank und was es kostet.",
    en: "3. If it fits, I show you the process step by step through to the signature at the bank, and what it costs.",
  } as const;
  const voll = (m: any) => `${m.betreff}\n${klar(m)}\n${m.fussSatz}`;
  const pruefeJustin = async (m: any, fall: string) => {
    const t = voll(m);
    pruefe(!VERBOTEN.test(t), "Justins Fassung: kein „Festpreis“, „fixed price“, „Ihr Paket“, „your package“, „no obligation“, „kostenlos“", `${fall}: ${(VERBOTEN.exec(t) ?? [""])[0]}`);
    const funde = await LP.leadMailPruefen(m, { maraNummer: nr });
    pruefe(funde.length === 0, "Justins Fassung: leadMailPruefen ohne Fund (Wortwand, Global-Regeln, Bank-Satz, Betrag, Sie-Form, Link-Wand, Platzhalter)", `${fall}: ${funde.join("; ")}`);
    pruefe(!t.includes(GP) && !/aus unserem Team|from our team/.test(t), "Justins Fassung: keine Gesprächsperson im Text", fall);
  };
  const N = (stufe: 1 | 2 | 3, over: Record<string, unknown> = {}) => T.nachfassText(stufe, {
    sprache: "de", name: "Max Mustermann", link: LINK, willkommenAm: new Date("2026-11-05T09:30:00Z"), jetzt: new Date("2026-11-06T09:30:00Z"),
    anrufVersuch: null, angaben: "antworten", firma: "Muster Logistik GmbH", ...over,
  } as any);
  let nW = 0, nN = 0, n34 = 0;
  // W, Teil 1: jede Antwort-Kombination mit Start 1–4 aus beiden Formularen, Kalender frei und leer.
  for (const sprache of ["de", "en"] as const) for (const codes of SETS) for (const kalenderLeer of [false, true]) {
    nW++;
    const antworten = codes.map(A);
    const m = W({ sprache, antworten, kalenderLeer });
    const fall = `W ${sprache} meta ${codes.join("+")} leer=${kalenderLeer}`;
    await pruefeJustin(m, fall);
    pruefe(klar(m).includes(JUSTIN_SATZ[sprache]), "W: Justins Satz zum Gespräch („Im kostenfreien Gespräch …“ / “In a free call …”)", fall);
    // E-556 Runde 2 (08.12.2026): Der Folgesatz 3/4 entfällt jetzt auch bei Justin (vorher stand dort „kostenfrei“ doppelt: „Das erste
    // Gespräch ist kostenfrei.“ + „Im kostenfreien Gespräch …“), mit Gesprächsperson wie seit E-554. Der Fall wird am Start-Code erkannt
    // (nicht am Wortlaut) — so läuft die Prüfung nie still ins Leere, wenn sich der Satz ändert.
    pruefe(frei(klar(m), sprache) === 1, "W: „kostenfrei“ / “free” genau einmal (E-556 Runde 2)", fall);
    const folge = T.vorhabenSatz(antworten, sprache).folge;
    if (folge && /_[34]$/.test(codes.find((c) => /^wann_(?:starten|gruenden)_/.test(c)) ?? "")) {
      n34++;
      const mit = klar(W({ sprache, antworten, kalenderLeer, gespraechsperson: GP }));
      pruefe(folge === FREI_34[sprache] && !klar(m).includes(folge) && !mit.includes(folge) && frei(klar(m), sprache) === 1 && frei(mit, sprache) === 1,
        "Start 3/4: der Folgesatz „kostenfrei“ / “free of charge” entfällt bei Justin und mit Gesprächsperson — das Wort steht genau einmal", `${fall}: ${folge}`);
    }
  }
  // 2 Sprachen × Kalender frei/leer × (Kapital: Vorhaben 1–3 × Start 3/4 + US: Wofür 1–5 × Gründung 3/4) = 64.
  ok(n34 >= 64, `Start 3/4 mit Folgesatz: ${n34} Fassungen geprüft (beide Sprachen, beide Formulare, soll mindestens 64)`);
  // W, Teil 2: Website, Wunschzeit, Bestandskunde, Österreich, Empfehlung, WhatsApp, ohne persönlichen Link, Nachtrag, wer anruft.
  const RUFE = [RUF, { kollege: null, art: "persoenlich" as const }, { kollege: "Paul Beispiel", art: "versucht" as const }];
  const EXTRAS = (sprache: "de" | "en"): Record<string, unknown>[] => [{}, { mitNachricht: true }, { paketName: "Paket Start (Muster)" }, { wunschzeit: "vormittags" },
    { bestandskunde: true }, { oesterreich: true }, { empfehler: { name: "Eva Muster", nachname: "Muster", anrede: "Frau" } }, { whatsapp: WA[sprache] },
    { link: { ...LINK, vorausgefuellt: false } }, { eingangAm: new Date(JETZT.getTime() - 30 * 3_600_000) }];
  for (const sprache of ["de", "en"] as const) for (const kanal of ["meta", "website"] as const) for (const kalenderLeer of [false, true]) for (const ruf of RUFE)
  for (const extra of EXTRAS(sprache)) {
    nW++;
    const m = W({ sprache, kanal, kalenderLeer, ruf, antworten: kanal === "meta" ? ["vorhaben_1", "kapitalrahmen_ziel_1", "wann_starten_3"].map(A) : [], ...extra });
    await pruefeJustin(m, `W ${sprache} ${kanal} leer=${kalenderLeer} ${ruf.art} ${Object.keys(extra).join("+") || "–"}`);
    pruefe(frei(klar(m), sprache) === 1, "W: „kostenfrei“ / “free” genau einmal (E-556 Runde 2)", `W ${sprache} ${kanal} leer=${kalenderLeer} ${ruf.art} ${Object.keys(extra).join("+") || "–"}`);
  }
  // N1–N3: Stufe, Kalender frei und leer, Angaben, Anrufversuch, WhatsApp, Empfehlung, ohne Firma.
  for (const sprache of ["de", "en"] as const) for (const stufe of [1, 2, 3] as const) for (const kalenderLeer of [false, true])
  for (const angaben of ["antworten", "nachricht", null] as const) for (const anrufVersuch of [null, { am: new Date("2026-11-05T13:00:00Z"), kollege: "Paul Beispiel", weiblich: false }])
  for (const extra of [{}, { whatsapp: WA[sprache] }, { empfehlung: true }, { firma: null }] as Record<string, unknown>[]) {
    nN++;
    const m = N(stufe, { sprache, kalenderLeer, angaben, anrufVersuch, ...extra });
    const fall = `N${stufe} ${sprache} leer=${kalenderLeer} ${angaben} versuch=${!!anrufVersuch} ${Object.keys(extra).join("+") || "–"}`;
    await pruefeJustin(m, fall);
    if (stufe === 2) {
      pruefe(klar(m).includes(N2_Z3[sprache]), "N2: Zeile 3 „… und was es kostet.“ / “…, and what it costs.”", fall);
      pruefe(klar(m).includes(sprache === "en" ? "Thirty minutes, free of charge, by phone" : "Dreißig Minuten, kostenfrei, am Telefon"), "N2: „Dreißig Minuten, kostenfrei, am Telefon“", fall);
    }
  }
  sammelAus(nW + nN);
  // Schnappschüsse — vorher → nachher, bewusst nachgezogen.
  ok(klar(W()).includes(JUSTIN_SATZ.de), "W deutsch: „Im kostenfreien Gespräch …“ (vorher „Im kostenlosen Gespräch …“), sonst Justins Wortlaut");
  // E-556 Runde 2 (08.12.2026): vorher „… a business in the US. The initial call is free of charge.“ → nachher ohne den Folgesatz (Justins
  // Gesprächs-Satz sagt schon “free”); vorhabenSatz liefert ihn weiter (vor E-556: „An initial call comes with no obligation.“).
  const a3en = ["vorhaben_3", "kapitalrahmen_ziel_2", "wann_starten_3"].map(A);
  ok(String((W({ sprache: "en", antworten: a3en }).bloecke[1] as any).text) === "You would like to pursue both at a later date: the route to capital and a business in the US."
    && T.vorhabenSatz(a3en, "en").folge === "The initial call is free of charge.", "W englisch, Start 3: das Vorhaben ohne Folgesatz; vorhabenSatz liefert “The initial call is free of charge.”");
  const n2en = klar(N(2, { sprache: "en" }));
  ok(n2en.includes(N2_Z3.en) && n2en.includes("Thirty minutes, free of charge, by phone:\nhttps://fiaon.com/g/AbCdEfGh23"), "N2 englisch: “…, and what it costs.” (vorher “…, and the fixed price for your package.”)");
  ok(klar(N(2, { kalenderLeer: true })).includes("Dreißig Minuten, kostenfrei, am Telefon. Nennen Sie mir in einer kurzen Antwort zwei, drei Zeiten"), "N2 ohne freie Zeit: „kostenfrei“ auch dort (vorher „kostenlos“)");
  // Quelltext ohne Kommentare: Die alten Wörter stehen in keinem Lead-Mail-Text mehr (nur noch im Vorher→Nachher der Kommentare).
  const quelle = lies("shared/fiaon-global-lead-texte.ts").split("\n").filter((z) => !/^\s*(?:\/\/|\*|\/\*\*)/.test(z)).join("\n");
  ok(!VERBOTEN.test(quelle), `Quelltext (ohne Kommentare): kein „kostenlos“, „Festpreis“, „no obligation“, „Ihr Paket“ mehr (${(VERBOTEN.exec(quelle) ?? [""])[0]})`);
}

abschnitt("A23 E-556 Runde 2 (08.12.2026): Länder in W und N — Österreich/unbekannt vorsichtig, Schweiz/anderes Land ohne Konto, Deutschland unverändert");
{
  // Fund K3 (Justins harte Regel FMA/E-488 gilt auch für seinen eigenen Wortlaut). Das Land kommt im Betrieb aus der Lead-Lage
  // (leadLand: Spalte der Anfrage → Vorwahl → Mail-Endung, dieselbe Quelle wie die Feiertage). Erfundene Menschen (Repo öffentlich).
  const POS_AT = GS.WEITERE_SAETZE["POSITIONIERUNG-AT"], KONTO_CH = GS.WEITERE_SAETZE["KONTO-CH"];
  const kontoChKlein = KONTO_CH.en.charAt(0).toLowerCase() + KONTO_CH.en.slice(1);
  const GP = "Erika Beispiel";
  const nr = "4915100000000";
  const MB = await import("../shared/fiaon-mara-business");
  const WA = { de: { url: MB.waGlobalLink(nr, "AbCdEfGh23", "de")! }, en: { url: MB.waGlobalLink(nr, "AbCdEfGh23", "en")! } };
  const UNBRAUCHBAR = [null, "", "E", "erika@muster.example", "{vorname}"];
  // Österreich und unbekannt: kein Wort zu Konto, Kapital, Finanzierung, Auszahlung, Bank, Karte, Kredit, kein Betrag, keine Partner-
  // Fachleute, kein Preis-Wort, nie „Unternehmensberatung“ (Bauplan Regel 3, LAENDER_REGELN.AT).
  const AT_WAND = {
    de: /\bkont(?:o|en)\w*|kapital|finanzier|auszahl|\bbank|karte|kredit|€|us-dollar|partner-?anw|steuerberat|unternehmensberat|kostet|preis/i,
    en: /\baccounts?\b|capital|financ|disburs|\bbank|\bcards?\b|credit|€|\$|partner lawyer|tax advis|consultan|\bcosts?\b|price/i,
  } as const;
  // Schweiz und ein anderes Land: kein Konto- und kein Kartenwort, keine Bank-Unterschrift (LAENDER_REGELN.CH: nur KONTO-CH).
  const CH_WAND = { de: /\bkont(?:o|en)\w*|karte|\bbank\b/i, en: /\baccounts?\b|\bcards?\b|\bbank\b/i } as const;
  const K3 = /US-Konto|bank account|Weg zum Kapital|route to capital|Unterschrift bei der Bank|signature at the bank|Partner-Anwälten|partner lawyers/;
  const fassungVon = (land: string | null) => (land === "DE" ? "de" : land === "CH" || land === "ANDERES" ? "ch" : "at");
  const ohneLinks = (t: string) => t.replace(/https?:\/\/\S+/g, "");
  const ohneFeld = (o: Record<string, unknown>, feld: string) => { const c = { ...o }; delete c[feld]; return c; };
  const LAENDER = ["DE", "CH", "ANDERES", "AT", null] as const;

  // leadLand: zwei Buchstaben aus der Lead-Lage → DE/AT/CH/ANDERES, sonst null.
  const LL: [unknown, string | null][] = [["DE", "DE"], ["at", "AT"], [" ch ", "CH"], ["LI", "ANDERES"], ["US", "ANDERES"], ["ANDERES", "ANDERES"],
    [null, null], [undefined, null], ["", null], ["D", null], ["d e", null],
    // E-556 Runde 4 (Gegenprüfung 3, Technik-Fund 5): ein ausgeschriebenes Land wird gelesen (vorher: "Deutschland" → null).
    ["Deutschland", "DE"], ["Österreich", "AT"], ["austria", "AT"], [" Schweiz ", "CH"], ["Frankreich", null]];
  for (const [ein, soll] of LL) pruefe(T.leadLand(ein) === soll, "leadLand: DE/AT/CH bleiben (auch ausgeschrieben), jedes andere Länderkürzel = ANDERES, sonst null (unbekannt)", `${JSON.stringify(ein)} → ${T.leadLand(ein)}`);
  sammelAus(LL.length);

  // vorhabenSatz / angabenSatz: Österreich und unbekannt ohne „Kapital“; Deutschland, Schweiz, anderes Land wie ohne `land`.
  const reihe = (p: string, von: number, bis: number) => Array.from({ length: bis - von + 1 }, (_, i) => `${p}_${von + i}`);
  const SETS: string[][] = [
    ...reihe("vorhaben", 1, 4).flatMap((v) => reihe("wann_starten", 1, 4).map((st) => [v, "kapitalrahmen_ziel_2", st])),
    ...reihe("wofuer", 1, 5).flatMap((w) => reihe("wann_gruenden", 1, 4).map((g) => [w, g, "rolle_1"])),
  ];
  let nV = 0;
  for (const codes of SETS) for (const sprache of ["de", "en"] as const) {
    nV++;
    const ant = codes.map(A);
    const fall = `${codes.join("+")} ${sprache}`;
    const ohne = T.vorhabenSatz(ant, sprache);
    for (const land of ["DE", "CH", "ANDERES"] as const) pruefe(JSON.stringify(T.vorhabenSatz(ant, sprache, land)) === JSON.stringify(ohne) && T.angabenSatz(ant, sprache, land) === T.angabenSatz(ant, sprache), "vorhabenSatz/angabenSatz: Deutschland, Schweiz, anderes Land wie ohne `land`", `${fall} ${land}`);
    for (const land of ["AT", null] as const) {
      const v = T.vorhabenSatz(ant, sprache, land);
      pruefe(!/kapital|capital/i.test(`${v.satz} ${v.folge} ${T.angabenSatz(ant, sprache, land)}`), "vorhabenSatz/angabenSatz Österreich/unbekannt: kein „Kapital“", `${fall} ${land}: ${v.satz}`);
      pruefe(!!v.satz === !!ohne.satz && v.folge === ohne.folge, "vorhabenSatz Österreich/unbekannt: derselbe Aufbau (Satz da, wo er da ist; derselbe Folgesatz)", `${fall} ${land}`);
      if (!codes.some((c) => /^vorhaben_[13]$/.test(c))) pruefe(JSON.stringify(v) === JSON.stringify(ohne), "vorhabenSatz Österreich/unbekannt: ohne Kapital-Vorhaben (2, 4, US-Formular) wie bisher", `${fall} ${land}`);
    }
  }
  sammelAus(nV);
  ok(T.vorhabenSatz(["vorhaben_1", "kapitalrahmen_ziel_2", "wann_starten_1"].map(A), "de", "AT").satz === "Sie möchten so bald wie möglich eine eigene US-Gesellschaft gründen."
    && T.vorhabenSatz(["vorhaben_3", "kapitalrahmen_ziel_2", "wann_starten_4"].map(A), "en", null).satz === "You would first like to find out at your own pace how to build a business in the US with your own US company.",
    "vorhabenSatz Österreich/unbekannt im Wortlaut (Vorhaben 1: die eigene US-Gesellschaft gründen · Vorhaben 3: ein Geschäft in den USA mit eigener Gesellschaft)");

  // W — jede Länder-Fassung, Justin und Gesprächsperson, deutsch und britisch.
  const EXTRAS = (sprache: "de" | "en"): Record<string, unknown>[] => [{}, { mitNachricht: true }, { paketName: "Paket Start (Muster)" }, { wunschzeit: "vormittags" },
    { bestandskunde: true }, { empfehler: { name: "Eva Muster", nachname: "Muster", anrede: "Frau" } }, { whatsapp: WA[sprache] }, { link: { ...LINK, vorausgefuellt: false } },
    { eingangAm: new Date(JETZT.getTime() - 30 * 3_600_000) }, { kalenderLeer: true }, { ruf: { kollege: null, art: "persoenlich" } }];
  const FAELLE = (sprache: "de" | "en"): { name: string; ein: Record<string, any> }[] => [
    ...SETS.map((codes) => ({ name: `meta ${codes.join("+")}`, ein: { kanal: "meta", antworten: codes.map(A) } })),
    ...EXTRAS(sprache).map((x) => ({ name: `website ${Object.keys(x).join("+") || "–"}`, ein: { kanal: "website", antworten: [], ...x } })),
    ...EXTRAS(sprache).map((x) => ({ name: `meta ${Object.keys(x).join("+") || "–"}`, ein: { kanal: "meta", antworten: ["vorhaben_3", "kapitalrahmen_ziel_2", "wann_starten_1"].map(A), ...x } })),
  ];
  let nW = 0;
  for (const sprache of ["de", "en"] as const) for (const f of FAELLE(sprache)) for (const land of LAENDER) for (const gp of [null, GP]) {
    nW++;
    const basis: Record<string, any> = { sprache, ...f.ein, land, ...(gp ? { gespraechsperson: gp } : {}) };
    const fall = `W ${sprache} ${f.name} ${land ?? "unbekannt"} ${gp ? "Gesprächsperson" : "Justin"}`;
    const m = W(basis);
    const k = klar(m), kt = ohneLinks(k);
    const funde = await LP.leadMailPruefen(m, { maraNummer: nr });
    pruefe(funde.length === 0, "W jedes Land: die Wand bleibt still (Wortwand, Global-Regeln, Bank-Satz, Betrag, Sie-Form, Link-Wand, Platzhalter)", `${fall}: ${funde.join("; ")}`);
    pruefe((k.match(/[–—]/g) ?? []).length <= 1, "W jedes Land: höchstens ein Gedankenstrich", fall);
    pruefe((k.match(sprache === "de" ? /kostenfrei/g : /\bfree\b/g) ?? []).length === 1, "W jedes Land: „kostenfrei“ / “free” genau einmal", fall);
    pruefe(!/interessieren sich für|interested in Paket|Paket Start/.test(k), "W jedes Land: kein alter Paketname", fall);
    if (gp) pruefe(k.includes(sprache === "en" ? `Your initial call will be with ${GP} from our team` : `Ihr Erstgespräch führt ${GP} aus unserem Team`), "W jedes Land: nennt die Gesprächsperson", fall);
    else for (const g of UNBRAUCHBAR) pruefe(JSON.stringify(W({ ...basis, gespraechsperson: g })) === JSON.stringify(m), "W jedes Land: ohne brauchbare Gesprächsperson byte-gleich wie Justins Fassung desselben Landes (E-554)", `${fall} „${String(g)}“`);
    const fassung = fassungVon(land);
    if (fassung === "de") {
      pruefe(JSON.stringify(m) === JSON.stringify(W(ohneFeld(basis, "land"))), "W Deutschland: byte-gleich wie ohne `land` (Justins Wortlaut wie in Runde 1)", fall);
    } else if (fassung === "ch") {
      const de = klar(W({ ...basis, land: "DE" }));
      const soll = sprache === "de"
        ? de.replace(" eine eigene US-Gesellschaft mit US-Konto auf,", " eine eigene US-Gesellschaft auf,").replace("Wir kümmern uns um alles bis zur Unterschrift bei der Bank.", KONTO_CH.de)
        : de.replace("We set up a US company with a US bank account for", "We set up a US company for")
          .replace("we take care of everything right through to the signature at the bank.", kontoChKlein).replace("We take care of everything right through to the signature at the bank.", KONTO_CH.en);
      pruefe(k === soll, "W Schweiz/anderes Land: wie Deutschland — nur ohne „mit US-Konto“ und mit KONTO-CH statt der Bank-Unterschrift", fall);
      pruefe(!CH_WAND[sprache].test(kt) && k.toLowerCase().includes(KONTO_CH[sprache].toLowerCase()), "W Schweiz/anderes Land: kein Konto- oder Kartenwort, keine Bank, KONTO-CH steht drin", `${fall}: ${(CH_WAND[sprache].exec(kt) ?? [""])[0]}`);
    } else {
      pruefe(!AT_WAND[sprache].test(kt), "W Österreich/unbekannt: kein Konto, Kapital, Finanzierung, Bank, Karte, Kredit, Betrag, keine Partner-Fachleute, kein Preis-Wort, nie „Unternehmensberatung“", `${fall}: ${(AT_WAND[sprache].exec(kt) ?? [""])[0]}`);
      pruefe(!K3.test(k), "W Österreich/unbekannt: keiner der Sätze aus Fund K3 (US-Konto, Weg zum Kapital, Bank-Unterschrift, Partner-Satz)", `${fall}: ${(K3.exec(k) ?? [""])[0]}`);
      pruefe(k.includes(POS_AT[sprache]), "W Österreich/unbekannt: POSITIONIERUNG-AT", fall);
      pruefe(k.includes(sprache === "de" ? "ob eine US-Gesellschaft zu Ihrem Vorhaben passt und wie wir sie gründen." : "whether a US company suits your plans and how we form it."), "W Österreich/unbekannt: der Gesprächs-Satz endet „… passt und wie wir sie gründen.“", fall);
      if (land === null) pruefe(JSON.stringify(m) === JSON.stringify(W({ ...basis, land: "AT" })), "W unbekanntes Land: genau die Österreich-Fassung (Bauplan Regel 3)", fall);
      if (land === "AT") pruefe(JSON.stringify(W({ ...ohneFeld(basis, "land"), oesterreich: true })) === JSON.stringify(m), "W Altfeld `oesterreich: true` ohne `land`: die Österreich-Fassung", fall);
    }
  }
  sammelAus(nW);

  // N — nur N2 Zeile 3 hängt am Land; N1 und N3 sind in jedem Land gleich.
  const N = (stufe: 1 | 2 | 3, over: Record<string, unknown> = {}) => T.nachfassText(stufe, {
    sprache: "de", name: "Max Mustermann", link: LINK, willkommenAm: new Date("2026-11-05T09:30:00Z"), jetzt: new Date("2026-11-06T09:30:00Z"),
    anrufVersuch: null, angaben: "antworten", firma: "Muster Logistik GmbH", ...over,
  } as any);
  const Z3: Record<"de" | "ch" | "at", Record<"j" | "gp", Record<"de" | "en", string>>> = {
    de: {
      j: { de: "3. Passt es, zeige ich Ihnen den Ablauf Schritt für Schritt bis zur Unterschrift bei der Bank und was es kostet.", en: "3. If it fits, I show you the process step by step through to the signature at the bank, and what it costs." },
      gp: { de: "3. Passt es, sehen Sie den Ablauf Schritt für Schritt bis zur Unterschrift bei der Bank und was es kostet.", en: "3. If it fits, you see the process step by step through to the signature at the bank, and what it costs." },
    },
    ch: {
      j: { de: "3. Passt es, zeige ich Ihnen den Ablauf Schritt für Schritt und was es kostet.", en: "3. If it fits, I show you the process step by step, and what it costs." },
      gp: { de: "3. Passt es, sehen Sie den Ablauf Schritt für Schritt und was es kostet.", en: "3. If it fits, you see the process step by step, and what it costs." },
    },
    at: {
      j: { de: "3. Passt es, zeige ich Ihnen Schritt für Schritt, wie wir Ihre US-Gesellschaft gründen.", en: "3. If it fits, I show you step by step how we form your US company." },
      gp: { de: "3. Passt es, sehen Sie Schritt für Schritt, wie wir Ihre US-Gesellschaft gründen.", en: "3. If it fits, you see step by step how we form your US company." },
    },
  };
  let nN = 0;
  for (const sprache of ["de", "en"] as const) for (const stufe of [1, 2, 3] as const) for (const kalenderLeer of [false, true]) for (const angaben of ["antworten", null] as const)
  for (const anrufVersuch of [null, { am: new Date("2026-11-05T13:00:00Z"), kollege: "Paul Beispiel", weiblich: false }]) for (const extra of [{}, { whatsapp: WA[sprache] }] as Record<string, unknown>[])
  for (const land of LAENDER) for (const gp of [null, GP]) {
    nN++;
    const basis: Record<string, any> = { sprache, kalenderLeer, angaben, anrufVersuch, ...extra, land, ...(gp ? { gespraechsperson: gp } : {}) };
    const fall = `N${stufe} ${sprache} leer=${kalenderLeer} ${angaben} versuch=${!!anrufVersuch} ${Object.keys(extra).join("+") || "–"} ${land ?? "unbekannt"} ${gp ? "Gesprächsperson" : "Justin"}`;
    const m = N(stufe, basis);
    const kt = ohneLinks(klar(m));
    const funde = await LP.leadMailPruefen(m, { maraNummer: nr });
    pruefe(funde.length === 0, "N jedes Land: die Wand bleibt still", `${fall}: ${funde.join("; ")}`);
    if (land === "DE" || stufe !== 2) pruefe(JSON.stringify(m) === JSON.stringify(N(stufe, ohneFeld(basis, "land"))), "N1/N3 in jedem Land und N2 in Deutschland: byte-gleich wie ohne `land`", fall);
    if (!gp) for (const g of UNBRAUCHBAR) pruefe(JSON.stringify(N(stufe, { ...basis, gespraechsperson: g })) === JSON.stringify(m), "N jedes Land: ohne brauchbare Gesprächsperson byte-gleich (E-554)", `${fall} „${String(g)}“`);
    if (stufe !== 2) continue;
    const fassung = fassungVon(land);
    const z3 = ((m.bloecke.find((b: any) => b.art === "zeilen") as any)?.zeilen ?? [])[2];
    pruefe(z3 === Z3[fassung][gp ? "gp" : "j"][sprache], "N2 Zeile 3 je Land (Deutschland wie bisher · Schweiz/anderes Land ohne Bank-Wort · Österreich/unbekannt „wie wir Ihre US-Gesellschaft gründen“)", `${fall}: ${z3}`);
    if (fassung === "at") pruefe(!AT_WAND[sprache].test(kt) && !K3.test(kt), "N2 Österreich/unbekannt: kein Konto, Kapital, Bank, Preis-Wort", `${fall}: ${(AT_WAND[sprache].exec(kt) ?? K3.exec(kt) ?? [""])[0]}`);
    if (fassung === "ch") pruefe(!CH_WAND[sprache].test(kt), "N2 Schweiz/anderes Land: kein Konto- oder Kartenwort, keine Bank", `${fall}: ${(CH_WAND[sprache].exec(kt) ?? [""])[0]}`);
  }
  sammelAus(nN);
  ok(nW >= 1000 && nN >= 900, `Länder-Fassungen geprüft: ${nW} W, ${nN} N`);

  // Deutschland byte-gleich wie in Runde 1 (cafa551a): ein Schnappschuss-Hash über 560 deutsche Fassungen, die Runde 2 nicht berührt
  // (Start 1/2 beider Formulare, Website ohne Paketwunsch, vier Arten „wer ruft an“, Justin und Gesprächsperson, N1–N3). Der Wert ist
  // mit dem Modul aus Runde 1 gerechnet. Ändert jemand den deutschen Wortlaut, wird diese Prüfung rot — dann bewusst nachziehen.
  const SCHNAPPSCHUSS_DE_RUNDE1 = "f954dd9b6f72f42fa58c2fa007cc296386649828bbd745e170fe5987d856f781";
  const deSchnappschuss = (mitLand: boolean): { hash: string; n: number } => {
    const SETS12: string[][] = [
      ...reihe("vorhaben", 1, 4).flatMap((v) => reihe("wann_starten", 1, 2).map((st) => [v, "kapitalrahmen_ziel_2", st])),
      ...reihe("wofuer", 1, 5).flatMap((w) => reihe("wann_gruenden", 1, 2).map((g) => [w, g, "rolle_1"])),
    ];
    const RUFE = [{ kollege: "Daniel Beispiel", weiblich: false, art: "heute" }, { kollege: null, art: "persoenlich" }, { kollege: "Paul Beispiel", art: "versucht" },
      { kollege: "Daniela Beispiel", weiblich: true, art: "ab", abTag: new Date("2026-11-09T09:00:00Z") }];
    const EX: Record<string, unknown>[] = [{}, { mitNachricht: true }, { wunschzeit: "vormittags" }, { bestandskunde: true }, { empfehler: { name: "Eva Muster", nachname: "Muster", anrede: "Frau" } },
      { link: { ...LINK, vorausgefuellt: false } }, { eingangAm: new Date(JETZT.getTime() - 30 * 3_600_000) }, { kalenderLeer: true }];
    const land = mitLand ? { land: "DE" } : {};
    const teile: string[] = [];
    for (const sprache of ["de", "en"] as const) for (const gp of [null, GP]) for (const ruf of RUFE) {
      const basis = { sprache, name: "Max Mustermann", mitNachricht: false, paketName: null, oesterreich: false, bestandskunde: false, link: LINK,
        eingangAm: new Date(JETZT.getTime() - 12 * 60_000), jetzt: JETZT, ruf, ...(gp ? { gespraechsperson: gp } : {}), ...land };
      for (const codes of SETS12) teile.push(JSON.stringify(T.willkommenText({ ...basis, kanal: "meta", antworten: codes.map(A) } as any)));
      for (const x of EX) teile.push(JSON.stringify(T.willkommenText({ ...basis, kanal: "website", antworten: [], ...x } as any)));
    }
    for (const sprache of ["de", "en"] as const) for (const stufe of [1, 2, 3] as const) for (const kalenderLeer of [false, true]) for (const angaben of ["antworten", "nachricht", null])
    for (const anrufVersuch of [null, { am: new Date("2026-11-05T13:00:00Z"), kollege: "Paul Beispiel", weiblich: false }]) for (const gp of [null, GP]) {
      teile.push(JSON.stringify(T.nachfassText(stufe, { sprache, name: "Max Mustermann", link: LINK, willkommenAm: new Date("2026-11-05T09:30:00Z"), jetzt: new Date("2026-11-06T09:30:00Z"),
        anrufVersuch, angaben, firma: "Muster Logistik GmbH", kalenderLeer, ...(gp ? { gespraechsperson: gp } : {}), ...land } as any)));
    }
    return { hash: createHash("sha256").update(teile.join("\n")).digest("hex"), n: teile.length };
  };
  for (const mitLand of [false, true]) {
    const sn = deSchnappschuss(mitLand);
    ok(sn.n === 560 && sn.hash === SCHNAPPSCHUSS_DE_RUNDE1, `Deutschland ${mitLand ? "mit land „DE“" : "ohne land"}: ${sn.n} Fassungen byte-gleich wie in Runde 1 (Hash ${sn.hash.slice(0, 12)}…)`);
  }

  // Quelltext: der Server reicht das Land durch; das Info-Mail-Urteil trägt es (Vertrag mit der Info-Mail-Route, Fund T7).
  const post = lies("server/lib/fiaon-global-lead-post.ts");
  const ohneKommentar = (t: string) => t.split("\n").filter((z) => !/^\s*(?:\/\/|\*|\/\*\*)/.test(z)).join("\n");
  const wf = ohneKommentar(post.split("export async function willkommenFuer(")[1]?.split("\n}\n")[0] ?? "");
  const nf = ohneKommentar(post.split("export function nachfassFuer(")[1]?.split("\n}\n")[0] ?? "");
  ok(/land: leadLand\(lage\.land\),/.test(wf) && /land: leadLand\(lage\.land\),/.test(nf), "Server: W und N bekommen das Land der Lead-Lage (leadLand(lage.land))");
  // E-556 Runde 4 (Gegenprüfung 3, Fund 2): dieselbe Reihenfolge, jetzt über EINE Funktion (landRohWieLeadLage) — und Österreich gewinnt immer.
  ok(/const land = landRohWieLeadLage\(\{ land: a\.land, telefon, email \}\);/.test(post) && /import \{ landRohWieLeadLage \} from "@shared\/fiaon-global-vertrieb";/.test(post),
    "Lead-Lage: das Land über landRohWieLeadLage — Spalte der Anfrage → Vorwahl → Mail-Endung (dieselbe Quelle wie die Feiertage), Österreich gewinnt (Runde 4)");
  const urteil = ohneKommentar(post.split("export async function infoMailUrteil(")[1]?.split("\n}\n")[0] ?? "");
  const rueck = urteil.split("\n").filter((z) => /return \{/.test(z));
  ok(rueck.length >= 8 && rueck.every((z) => /\bland\b/.test(z)), `infoMailUrteil: jede Antwort trägt „land“ (${rueck.length} Stellen)`);
  ok(/const land = leadLand\(lage\.land\);/.test(urteil) && /\n  land: SatzLand \| null;\n\}/.test(post), "infoMailUrteil: das Land aus derselben Lead-Lage, Typ DE/AT/CH/ANDERES/null");
  const texte = lies("shared/fiaon-global-lead-texte.ts");
  const wt = ohneKommentar(texte.split("export function willkommenText(")[1]?.split("\n}\n")[0] ?? "");
  ok(wt.length > 1000 && !/e\.paketName/.test(wt), "W: der Paketwunsch wird nicht mehr gelesen (kein alter Paketname im Text)");
  ok(/WEITERE_SAETZE\["POSITIONIERUNG-AT"\]/.test(wt) && /WEITERE_SAETZE\["KONTO-CH"\]/.test(wt) && !texte.includes(POS_AT.de) && !texte.includes(KONTO_CH.de) && !texte.includes(POS_AT.en),
    "W: POSITIONIERUNG-AT und KONTO-CH per Import — nie getippt (Bauplan Regel 1)");
}

abschnitt("A24 E-556 Runde 3 (09.12.2026): keine Kaltakquise-Mail nach Österreich, anderes Land wie die Schweiz, Termin-Mails nach dem Land");
{
  const V = await import("../shared/fiaon-global-vertrieb");
  const LAENDER = ["DE", "CH", "AT", "ANDERES", null] as const;
  const ohneKommentar = (t: string) => t.split("\n").filter((z) => !/^\s*(?:\/\/|\*|\/\*\*)/.test(z)).join("\n");

  // ── Fund K2-1: die AT-Kalt-Sperre. EINE Regel (infoMailAtKalt) für die Route (409) und das Cockpit (Knopf aus). ──
  const gesperrt: string[] = [];
  for (const land of LAENDER) for (const lead of [false, true]) for (const erreicht of [false, true]) if (V.infoMailAtKalt({ land, lead, erreicht })) gesperrt.push(`${land ?? "unbekannt"}·${lead ? "Lead" : "kalt"}·${erreicht ? "erreicht" : "nicht erreicht"}`);
  gleich(gesperrt.join(" | "), "AT·kalt·nicht erreicht", "AT-Kalt-Sperre: gesperrt ist NUR Österreich ohne Anfrage und ohne erreichtes Gespräch (einer von 20 Fällen)");
  gleich(V.INFO_MAIL_AT_KALT, "Nach Österreich geht keine Kaltakquise-Mail — nur nach einem Gespräch mit Interesse oder an einen Lead, der sich selbst gemeldet hat.", "AT-Kalt-Sperre: der Satz der Route (409) — Runde 4: „nach einem Gespräch mit Interesse“");
  // E-556 Runde 4 (Gegenprüfung 3, Fund 3): „erreicht“ heißt für die Sperre sein Ja — „Erreicht — kein Interesse“ öffnet die Mail nicht.
  gleich(["erreicht_interesse", "erreicht_termin", "erreicht_antrag", "erreicht_kein_interesse", "nicht_erreicht", "mailbox", null].map((e) => V.infoMailNachJa(e)).join(","), "true,true,true,false,false,false,false",
    "AT-Kalt-Sperre: infoMailNachJa — nur Interesse, Termin, Antrag");
  const firmen = lies("server/routes/fiaon-firmen.ts");
  const mailRoute = firmen.split('router.post("/agent/firmen/:id/mail"')[1]?.split("\n});\n")[0] ?? "";
  // Runde 5: die Sperre als EINE reine Funktion (infoMailAtSperre) mit denselben Eingaben wie das Cockpit.
  const sperre = mailRoute.indexOf("if (infoMailAtSperre({ land, anfrageLead: urteil.lead, selbstGemeldet: karteSelbstGemeldet(firma), ergebnis: letzter?.ergebnis })) {");
  ok(sperre > 0 && sperre > mailRoute.indexOf("const land = infoMailKartenLand(urteil.land, firma.telefon, firma.email);") && sperre < mailRoute.indexOf("globalInfoMail({")
    && sperre < mailRoute.indexOf("neueMailSendenMitFaden(") && sperre < mailRoute.indexOf("lp.infoMailVermerken("),
    "AT-Kalt-Sperre in der Route: 409 nach dem Land, vor dem Text, dem Senden und dem Vermerk — es geht nichts hinaus, kein Protokoll, kein Nachfass-Stopp");
  // Nach einem erreichten Gespräch und an einen Lead bleibt die Österreich-Fassung — vorsichtig wie bisher.
  const AT_WAND24 = /finanzierung|auszahlung|\bkont(?:o|en)\w*|karte|kapital|kredit|€|us-dollar|unternehmensberatung/i;
  const atErreicht = globalInfoMail({ firma: "B GmbH", agentName: "P", art: "erreicht", land: "AT" }).text;
  const atLead = globalInfoMail({ firma: "B GmbH", agentName: "P", art: "nicht_erreicht", land: "AT", lead: { link: "https://fiaon.com/g/AbCdEfGh23", gespraechMit: "Erika Beispiel aus unserem Team" } }).text;
  ok(atErreicht.includes(GS.weitererSatz("POSITIONIERUNG-AT")) && atErreicht.includes(GS.weitererSatz("HONORAR-AT")) && !AT_WAND24.test(atErreicht) && !AT_WAND24.test(atLead),
    "Österreich nach „erreicht“ und als Lead: die Österreich-Fassung bleibt (POSITIONIERUNG-AT, HONORAR-AT, kein Betrag, kein Konto, keine Finanzierung)");

  // ── Fund K2-5: ein anderes Land — Konto und Karte wie die Schweiz, Finanzierung nur im Gespräch, das Honorar bleibt. ──
  const anderes = globalInfoMail({ firma: "B GmbH", agentName: "P", art: "erreicht", land: "ANDERES" }).text;
  const vierAlle = GS.vierSchritte("de", "ANDERES").schritte;
  ok(anderes.includes(`So arbeiten wir:\n${vierAlle[0].titel}: ${vierAlle[0].text}\nFür Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.\n\n${GS.satz("S12")} Sie zahlen per Rechnung und Überweisung an die ${FIAON_FIRMA.name}.`),
    "anderes Land: Platz 1 der Kurzfassung, „Für Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.“, danach das Honorar S12 mit dem Zahlungssatz");
  ok(!/\bkont(?:o|en)\w*|karte/i.test(anderes) && !anderes.includes(GS.satz("S2")) && !anderes.includes(GS.satz("S11")) && anderes.split(GS.weitererSatz("KONTO-CH")).length === 2
    && vierAlle.slice(1).every((x) => !anderes.includes(x.text)) && !/^\d\. /m.test(anderes),
    "anderes Land: kein Konto- oder Kartenwort, kein S2, kein S11, KONTO-CH genau einmal, kein Schritt zu Konten, Finanzierung oder Umschuldung, keine Liste mit nur „1.“");
  ok(!anderes.includes(V.honorarrechnerUrl()) && !anderes.includes(GS.satz("S7")) && anderes.includes("vereinbaren Sie ein Gespräch:"), "anderes Land: kein Honorarrechner-Weg, kein Geld-zurück, der Gesprächsweg ja");
  const ch = globalInfoMail({ firma: "B GmbH", agentName: "P", art: "erreicht", land: "CH" }).text, de = globalInfoMail({ firma: "B GmbH", agentName: "P", art: "erreicht", land: "DE" }).text;
  ok(/So arbeiten wir:\n1\. [^\n]+\n2\. [^\n]+\n3\. [^\n]+\n/.test(ch) && /So arbeiten wir:\n1\. [^\n]+\n2\. [^\n]+\n3\. [^\n]+\n4\. /.test(de) && !ch.includes("Für Ihren Wohnsitz") && !de.includes("Für Ihren Wohnsitz"),
    "Schweiz (drei Schritte) und Deutschland (vier Schritte): die nummerierte Liste wie vorher");

  // ── Fund T2-8: die Termin-Mails nach dem Land — dieselbe harte Regel wie in W und N (FMA/E-488). ──
  // 1. Die Sätze. Die Probe aus dem Fund: Vorhaben 1 (der Weg zum Kapital), Start so bald wie möglich.
  const probe = ["vorhaben_1", "wann_starten_1"].map(A);
  const KAPITAL_SATZ = "Ihre Angaben aus dem Formular liegen uns vor. Sie möchten so bald wie möglich über eine eigene US-Gesellschaft den Weg zum Kapital gehen, auch für Ihr Unternehmen hier.";
  gleich(T.angabenSatz(probe, "de"), KAPITAL_SATZ, "Terminbestätigung ohne `land`: Zeichen für Zeichen wie bisher");
  ok(T.angabenSatz(probe, "de", "DE") === KAPITAL_SATZ && T.angabenSatz(probe, "de", "CH") === KAPITAL_SATZ && T.angabenSatz(probe, "de", "ANDERES") === KAPITAL_SATZ, "Terminbestätigung Deutschland (und Schweiz, anderes Land): byte-gleich");
  gleich(T.angabenSatz(probe, "de", "AT"), "Ihre Angaben aus dem Formular liegen uns vor. Sie möchten so bald wie möglich eine eigene US-Gesellschaft gründen.", "Terminbestätigung Österreich: sein Vorhaben ohne „Kapital“");
  gleich(T.angabenSatz(probe, "de", null), T.angabenSatz(probe, "de", "AT"), "Terminbestätigung, Land unbekannt: wie Österreich (vorsichtig)");
  ok(!/capital/i.test(T.angabenSatz(probe, "en", "AT")) && /capital/i.test(T.angabenSatz(probe, "en")), "britisch ebenso: Österreich ohne “capital”, ohne Land wie bisher");
  // … und in der fertigen Bestätigung (global_termin): der Absatz mit seinen Angaben trägt für Österreich kein „Kapital“.
  {
    const { globalTerminPayload } = await import("../server/lib/fiaon-global-termin");
    const ant = ["vorhaben_3", "kapitalrahmen_ziel_2", "wann_starten_1"].map(A);
    for (const sprache of ["de", "en"] as const) {
      const basis = { email: "lead@pruef.example", name: "Max Mustermann", telefon: "+43 660 0000000", ansprechpartner: "Erika Beispiel", datumText: "11.11.2026", uhrzeit: "10:00", stornoToken: "a".repeat(48), sprache, beginn: new Date("2026-11-11T09:00:00Z"), firma: "Max Mustermann (Firma noch offen)", paketText: null, paket: null, lead: true };
      const at = mailRendern("global_termin", globalTerminPayload({ ...basis, angabenSatz: T.angabenSatz(ant, sprache, "AT") }) as any)!;
      const ohne = mailRendern("global_termin", globalTerminPayload({ ...basis, angabenSatz: T.angabenSatz(ant, sprache) }) as any)!;
      ok(!!at && at.fehlend.length === 0 && !/kapital|capital/i.test(at.text) && at.text.includes(T.angabenSatz(ant, sprache, "AT")), `${sprache} Terminbestätigung an einen Lead aus Österreich: rendert, der Satz über sein Vorhaben steht drin, kein „Kapital“ in der Mail`);
      ok(/kapital|capital/i.test(ohne.text) && ohne.text.includes(T.angabenSatz(ant, sprache)), `${sprache} Terminbestätigung ohne Land (Deutschland): wie bisher mit seinem Vorhaben im Wortlaut`);
      // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 1): die GANZE fertige Mail je Land — vorher hielt diese Prüfung die Österreich-Mail
      // nur gegen /kapital|capital/ und merkte „welches Paket dazu passt … bis zur Unterschrift bei der Bank“ nicht.
      const PAKET_BANK = /Paket|package|Unterschrift bei der Bank|signature at the bank|\bBank\b|\bbank\b|US-Konto|bank account/;
      for (const land of ["AT", null, "CH", "ANDERES"] as const) {
        const m = mailRendern("global_termin", globalTerminPayload({ ...basis, angabenSatz: T.angabenSatz(ant, sprache, land), land }) as any)!;
        // Runde 5 (Gegenprüfung 4, Kundensicht-Fund 4): basis.firma ist ein Platzhalter („(Firma noch offen)“) → der Satz ohne „Ihr Unternehmen“.
        ok(!!m && m.fehlend.length === 0 && !PAKET_BANK.test(m.text) && m.text.includes(T.terminGespraechSatz(sprache, land, { ohneFirma: true })) && !/Ihr Unternehmen heute|your company stands/.test(m.text),
          `${sprache} Terminbestätigung, Land ${land ?? "unbekannt"}: die ganze Mail ohne „Paket“ und ohne Bank-Wort; der Satz „Wir besprechen …“ in der Fassung des Landes ${(PAKET_BANK.exec(m?.text ?? "") ?? [""])[0]}`);
        if (land === "AT" || land === null) ok(!/kapital|capital|Konto|account/i.test(m.text), `${sprache} Terminbestätigung, Land ${land ?? "unbekannt"}: kein Wort zu Kapital oder Konto`);
        if (land === "CH" || land === "ANDERES") ok(m.text.includes(GS.WEITERE_SAETZE["KONTO-CH"][sprache]), `${sprache} Terminbestätigung, Land ${land}: mit dem festen Satz KONTO-CH`);
      }
      const de = mailRendern("global_termin", globalTerminPayload({ ...basis, angabenSatz: T.angabenSatz(ant, sprache, "DE"), land: "DE" }) as any)!;
      ok(!/Paket|package/i.test(de.text) && de.text.includes(sprache === "de" ? "bis zur Unterschrift bei der Bank." : "right through to the signature at the bank."),
        `${sprache} Terminbestätigung, Deutschland: Justins Satz bleibt („bis zur Unterschrift bei der Bank“) — nur ohne „Paket“`);
    }
  }
  // 2. Der Vorbereitungs-Absatz der Mail am Vortag: ohne `land` und für Deutschland, Schweiz, anderes Land byte-gleich; Österreich und
  //    unbekannt ohne die Frage nach dem Kapitalrahmen.
  const VSETS: (Antwort[] | null)[] = [null, [], ["vorhaben_3", "kapitalrahmen_ziel_2"].map(A), [A("wofuer_1")], [A("kapitalrahmen_ziel_1")], [A("wann_starten_1")],
    ["vorhaben_2", "wann_starten_4"].map(A), ["wofuer_5", "rolle_2"].map(A), ["vorhaben_4", "kapitalrahmen_ziel_4"].map(A)];
  let nV = 0;
  for (const a of VSETS) for (const sprache of ["de", "en"] as const) {
    nV++;
    const fall = `${a === null ? "null" : a.map((x) => x.code).join("+") || "leer"} ${sprache}`;
    const ohne = T.vorbereitungHtml(a, sprache);
    for (const land of ["DE", "CH", "ANDERES"] as const) pruefe(T.vorbereitungHtml(a, sprache, land) === ohne, "Vortag-Absatz: Deutschland, Schweiz, anderes Land byte-gleich wie ohne `land`", `${fall} ${land}`);
    pruefe(T.vorbereitungHtml(a, sprache, undefined) === ohne, "Vortag-Absatz: `land` undefined = ohne das Feld", fall);
    for (const land of ["AT", null] as const) {
      const v = T.vorbereitungHtml(a, sprache, land);
      pruefe(!/kapital|capital/i.test(v), "Vortag-Absatz Österreich/unbekannt: keine Frage nach dem Kapitalrahmen", `${fall} ${land}: ${v}`);
      pruefe(/kapital|capital/i.test(ohne) || v === ohne, "Vortag-Absatz Österreich/unbekannt: wo ohnehin keine Rahmen-Frage steht, bleibt er byte-gleich", `${fall} ${land}`);
      pruefe(v.includes(sprache === "de" ? "wo Sie bzw. Ihr Unternehmen ansässig sind" : "where you or your company are based") && /\.$/.test(v) && (v.match(/– /g) ?? []).length !== 1 && !/,$|,<br \/>$/.test(v),
        "Vortag-Absatz Österreich/unbekannt: die Frage nach dem Sitz bleibt, der Absatz endet mit dem Punkt, nie eine Liste mit einem Punkt", `${fall} ${land}: ${v}`);
      pruefe(!/\d|\$|€/.test(v), "Vortag-Absatz Österreich/unbekannt: keine Zahl, nichts vom Lead", `${fall} ${land}`);
    }
    pruefe(T.vorbereitungHtml(a, sprache, null) === T.vorbereitungHtml(a, sprache, "AT"), "Vortag-Absatz: unbekanntes Land = Österreich (Bauplan Regel 3)", fall);
  }
  sammelAus(nV);
  gleich(T.vorbereitungHtml(null, "de", "AT"), "Damit das Gespräch Ihnen viel bringt, notieren Sie gern vorab:<br />– was Sie in den USA vorhaben (zwei Sätze genügen),<br />– wo Sie bzw. Ihr Unternehmen ansässig sind.",
    "Vortag-Absatz Österreich ohne Antworten: der freigegebene Absatz ohne die Zeile zum Kapitalrahmen");
  gleich(T.vorbereitungHtml([], "en", null), "To get the most out of the call, you may like to note down beforehand:<br />– what you plan to do in the US (two sentences are enough),<br />– where you or your company are based.", "britisch ebenso");
  gleich(T.vorbereitungHtml([A("wofuer_1")], "de", "AT"), "Ihre Angaben aus dem Formular liegen uns vor. Damit das Gespräch Ihnen viel bringt, notieren Sie gern noch, wo Sie bzw. Ihr Unternehmen ansässig sind.",
    "Vortag-Absatz Österreich, nur das Vorhaben bekannt: EIN Satz (Sitz), keine Rahmen-Frage");
  // … in der fertigen Mail am Vortag und in der Nutzlast des Laufs.
  {
    const def = MAKE_EVENT_REGISTRY.find((e: any) => e.type === "global_termin_erinnerung") as any;
    for (const sprache of ["de", "en"] as const) {
      const sp = sprache === "en" ? { sprache: "en" } : {};
      const at = mailRendern("global_termin_erinnerung", { ...def.example, ...sp, vorbereitung_html: T.vorbereitungHtml(null, sprache, "AT"), antwort_an: "js@fiaon.com" })!;
      const frei = mailRendern("global_termin_erinnerung", { ...def.example, ...sp, vorbereitung_html: T.vorbereitungHtml(null, sprache), antwort_an: "js@fiaon.com" })!;
      ok(!!at && at.fehlend.length === 0 && !/kapital|capital/i.test(at.text) && !/<br/.test(at.text) && at.text.includes(sprache === "de" ? "– wo Sie bzw. Ihr Unternehmen ansässig sind." : "– where you or your company are based."),
        `${sprache} Mail am Vortag an einen Kontakt aus Österreich: rendert ohne Lücke, kein „Kapital“ in der ganzen Mail`);
      ok(frei.text.includes(sprache === "de" ? "– welches Ziel Sie für Ihren Kapitalrahmen haben." : "– what you are aiming for with your capital limit."), `${sprache} Mail am Vortag ohne Land (Deutschland): der freigegebene Absatz wie bisher`);
    }
    const G = await import("../server/lib/fiaon-global-gespraech");
    const g = { id: 1, personId: 1, agentId: 8, beginn: new Date("2026-11-12T09:30:00Z"), dauerMin: 30, status: "gebucht", stornoToken: "a".repeat(48), herkunft: "global_seite", notiz: "",
      gebuchtAm: new Date("2026-11-06T11:00:00Z"), anrede: "Frau", vorname: "Erika", nachname: "Beispiel", firma: "Beispiel GmbH", email: "erika@beispiel-gmbh.example", telefon: "+43 660 0000000",
      sprache: "de", ohneKundenmail: false, angebotId: null } as any;
    const ein = { anrufer: { name: "Paula Beispiel", vorname: "Paula" }, jetzt: new Date("2026-11-11T09:40:00Z"), stornoLink: "https://www.fiaon.com/termin/absagen/aaaa?anrede=sie&bereich=business" };
    const nOhne = G.globalGespraechNutzlast(g, ein), nDe = G.globalGespraechNutzlast(g, { ...ein, land: "DE" }), nAt = G.globalGespraechNutzlast(g, { ...ein, land: "AT" }), nNull = G.globalGespraechNutzlast(g, { ...ein, land: null });
    ok(JSON.stringify(nOhne) === JSON.stringify(nDe) && nOhne.vorbereitung_html === T.VORBEREITUNG_FREIGEGEBEN.de.replace(/\n/g, "<br />"), "Nutzlast der Mail am Vortag ohne `land` und für Deutschland: byte-gleich, der freigegebene Absatz (E-458)");
    ok(!/kapital/i.test(nAt.vorbereitung_html) && nAt.vorbereitung_html === nNull.vorbereitung_html && nAt.vorbereitung_html === T.vorbereitungHtml(null, "de", "AT")
      && JSON.stringify({ ...nAt, vorbereitung_html: "" }) === JSON.stringify({ ...nOhne, vorbereitung_html: "" }),
      "Nutzlast der Mail am Vortag für Österreich und unbekannt: NUR der Vorbereitungs-Absatz ändert sich (ohne Kapitalrahmen)");
  }
  // 3. Quelltext: die drei Aufrufer (und der Lauf am Vortag) geben das Land mit — über anfrageLand/gespraechLand, ohne Tabellen-Anweisung.
  const termin = lies("server/lib/fiaon-global-termin.ts"), gespraech = lies("server/lib/fiaon-global-gespraech.ts"), gruender = lies("server/routes/fiaon-gruender-termin.ts");
  // E-556 Runde 4 (Gegenprüfung 3, Fund 1): Das Land wird EINMAL gelesen und gilt für beide Sätze — den über sein Vorhaben (nur mit
  // Antworten) und den Satz „Wir besprechen …“ (terminGespraechSatz, immer). Vorher las jeder Aufrufer es nur für den Angaben-Satz.
  ok(/const terminLand: SatzLand \| null = await import\("\.\.\/routes\/fiaon-firmen"\)\s*\.then\(async \(m\) => \(lead\?\.anfrageId \? await m\.anfrageLand\(lead\.anfrageId\) : \(await import\("@shared\/fiaon-global-vertrieb"\)\)\.landWieLeadLage\(\{ land: k\.land, telefon: k\.telefon, email: k\.email \}\)\)\)\s*\.catch\(\(\) => null\);/.test(termin)
    && termin.includes('.then((a) => angabenSatz(a, k.sprache === "en" ? "en" : "de", a.length ? terminLand : null)).catch(() => "")') && termin.includes("angabenSatz: angaben, lead: true, land: terminLand,"),
    "Terminbestätigung (globalTerminBuchen): das Land der Anfrage (anfrageLand), ohne Anfrage Land, Vorwahl und Mail-Endung der Buchung — für angabenSatz und den Satz „Wir besprechen …“; eine Störung = vorsichtig");
  ok(gruender.includes('const terminLand = await import("./fiaon-firmen").then((m) => m.anfrageLand(ein.anfrageId)).catch(() => null);') && gruender.includes('.angabenSatz(a, en ? "en" : "de", a.length ? terminLand : null))')
    && gruender.includes("angabenSatz: angaben, lead: true, land: terminLand,"), "Gründer-Termin (Lead über /justin): das Land der Anfrage für beide Sätze");
  ok(gespraech.includes('const land = await import("../routes/fiaon-firmen").then((m) => m.gespraechLand(g.id, g)).catch(() => null);') && gespraech.includes("angabenSatz: angabenSatz(antworten, g.sprache, antworten.length ? land : null),")
    && /lead: istLeadGespraech\(\{ quelle: "global", herkunft: g\.herkunft \}\), land,/.test(gespraech),
    "Bestätigung nach dem Verschieben (globalBestaetigungNeu): das Land des Gesprächs (gespraechLand) für beide Sätze; Störung = vorsichtig");
  ok(/gespraech_satz: terminGespraechSatz\("en", ein\.land \?\? null, \{ ohneFirma: !firma \}\),/.test(termin) && /gespraech_satz: terminGespraechSatz\("de", ein\.land \?\? null, \{ ohneFirma: !firma \}\),/.test(termin),
    "globalTerminPayload: der Platzhalter gespraech_satz kommt in beiden Sprachen aus terminGespraechSatz (ohne Land = vorsichtig; Runde 5: ohne brauchbare Firma ohne „Ihr Unternehmen“)");
  ok(/const land = art === "global_termin_erinnerung"\s*\? await import\("\.\.\/routes\/fiaon-firmen"\)\.then\(\(m\) => m\.gespraechLand\(g\.id, g\)\)\.catch\(\(\) => null\)\s*: undefined;/.test(gespraech)
    && gespraech.includes("antworten, land,") && gespraech.includes("vorbereitung_html: vorbereitungHtml(ein.antworten ?? null, g.sprache, ein.land),"),
    "Mail am Vortag (gespraechMailSenden → globalGespraechNutzlast): der Vorbereitungs-Absatz mit dem Land; die anderen Gesprächs-Mails ohne (unverändert)");
  for (const [name, q] of [["fiaon-global-termin.ts", termin], ["fiaon-global-gespraech.ts", gespraech], ["fiaon-gruender-termin.ts", gruender]] as const) {
    const code = ohneKommentar(q);
    ok(!code.includes('angabenSatz(a, k.sprache === "en" ? "en" : "de"))') && !code.includes("angabenSatz(antworten, g.sprache)") && !code.includes('angabenSatz(a, en ? "en" : "de"))') && !code.includes("vorbereitungHtml(ein.antworten ?? null, g.sprache)"),
      `${name}: kein Aufruf mehr ohne Land (angabenSatz, vorbereitungHtml)`);
  }
  const buchen = ohneKommentar(termin.split("export async function globalTerminBuchen(")[1]?.split("\n}\n")[0] ?? "");
  ok(buchen.length > 2000 && !/leadLageLesen\(|leadPostSchema\(|CREATE TABLE|ALTER TABLE/.test(buchen), "Buchung (globalTerminBuchen): das Land kommt über EINE leichte Abfrage — keine Lead-Lage, keine Tabellen-Anweisung (sie wartet auf nichts Neues)");
  const al = firmen.split("export async function anfrageLand(")[1]?.split("\n}\n")[0] ?? "", gl = firmen.split("export async function gespraechLand(")[1]?.split("\n}\n")[0] ?? "";
  ok(/SELECT land, telefon, email FROM fiaon_anfragen WHERE id = \$\{anfrageId\}/.test(al) && /return a \? landWieLeadLage\(a\) : null;/.test(al) && /catch \{ return null; \}/.test(al)
    && /SELECT anfrage_id FROM fiaon_lead_gespraech WHERE termin_id = \$\{terminId\} AND anfrage_id IS NOT NULL/.test(gl) && /return landWieLeadLage\(\{ telefon: kontakt\?\.telefon, email: kontakt\?\.email \}\);/.test(gl)
    && !/INSERT|UPDATE|DELETE|CREATE TABLE|ALTER TABLE/.test(al + gl),
    "anfrageLand/gespraechLand (Firmen-Route): das Land der Anfrage wie die Lead-Lage, sonst Vorwahl und Mail-Endung des Kontakts — nur Lesen, wirft nie");
  // landWieLeadLage rechnet wie leadLageLesen (Spalte mit zwei Buchstaben → Vorwahl → Mail-Endung) — Österreich aus jeder der drei Quellen.
  gleich([V.landWieLeadLage({ land: "AT", telefon: "+49 151 00000000", email: "max@muster.example" }), V.landWieLeadLage({ land: null, telefon: "+43 660 0000000", email: "max@muster.example" }),
    V.landWieLeadLage({ land: "", telefon: "0660 0000000", email: "info@beispiel.at" }), V.landWieLeadLage({ land: "DE", telefon: "+43 660 0000000", email: "info@beispiel.at" }),
    V.landWieLeadLage({ land: null, telefon: "0151 0000000", email: "max@muster.example" }), V.landWieLeadLage({ land: "US" })].join(","),
  // E-556 Runde 4 (Gegenprüfung 3, Fund 2 — FMA/E-488): der vierte Fall („DE“ in der Spalte, +43 und .at) ist jetzt Österreich (vorher „DE“: die Spalte gewann).
  "AT,AT,AT,AT,,ANDERES", "landWieLeadLage: Spalte → Vorwahl → Mail-Endung — Österreich aus jeder Quelle gewinnt immer; nichts erkennbar = unbekannt");
  const post24 = lies("server/lib/fiaon-global-lead-post.ts");
  // Runde 4: Die Lead-Lage ruft jetzt dieselbe Funktion (landRohWieLeadLage) — die Reihenfolge steht nur noch an EINER Stelle.
  ok(/const land = landRohWieLeadLage\(\{ land: a\.land, telefon, email \}\);/.test(post24) && !/const landSpalte = /.test(post24)
    && /export function landWieLeadLage\([^)]*\): SatzLand \| null \{\s*return leadLand\(landRohWieLeadLage\(a\)\);\s*\}/.test(lies("shared/fiaon-global-vertrieb.ts")),
    "… und die Lead-Lage rechnet mit derselben Funktion (landRohWieLeadLage) — landWieLeadLage ist leadLand davon");

  // ── Fund T2-14: das Entwurf-Skript für ältere Leads gibt das Land mit (vorher nur „oesterreich“). ──
  const skript24 = lies("scripts/lead-willkommen-entwuerfe.ts");
  ok(/oesterreich: land === "AT",\n\s+land: T\.leadLand\(land\),/.test(skript24), "Entwurf-Skript: land: T.leadLand(land) — Schweiz, anderes Land und unbekannt bekommen ihre Länder-Fassung (T2-14)");
}

// ═══════════════════════════════════════════════════════════════════════════
if (LOKAL_DB) {
  abschnitt("B0 Aufbau (Wegwerf-Kopie, erfundene Menschen, Attrappen)");
  const { sqlPool: sql } = await import("../server/lib/db-pool");
  const G = await import("../server/lib/fiaon-global-termin");
  const M = await import("../server/lib/fiaon-meta-leads");
  const D = await import("../server/lib/fiaon-lead-dossier");
  const LW = await import("../server/lib/fiaon-lead-weg");
  const GG = await import("../server/lib/fiaon-global-gespraech");
  const LAUF = randomBytes(3).toString("hex");
  const DOM = `lm-${LAUF}.example`;
  const mail = (n: number) => `lm-${LAUF}-${n}@${DOM}`;
  const nummer = (n: number) => `+4915100${String(parseInt(LAUF, 16) % 1000).padStart(3, "0")}${String(n).padStart(3, "0")}`;
  const JS = LP.LEAD_POSTFACH;
  const dossierPost: any[] = [], wegPost: any[] = [], meldungen: any[] = [];
  LW.leadWegVersandSetzen(async (m: any) => { wegPost.push(m); return { ok: true, messageId: `<lmw-${LAUF}-${wegPost.length}@example.com>` }; });
  D.dossierVersandSetzen(async (m: any) => { dossierPost.push(m); return { ok: true, messageId: `<lmd-${LAUF}-${dossierPost.length}@example.com>` }; });
  LP.leadPostMeldungSetzen(async (m: any) => { meldungen.push(m); return { ok: true, messageId: `<lmm-${LAUF}-${meldungen.length}@example.com>` }; });

  // ── Die Gmail-Attrappe: ein Postfach js@ im Speicher ──
  type Post = { id: string; threadId: string; ordner: "sent" | "inbox"; von: string; an: string; vonName?: string; betreff: string; text: string; html?: string; datum: Date; auto?: boolean };
  const post: Post[] = [];
  let pn = 0;
  const pid = () => `lm${LAUF}x${++pn}`;
  const handschrift = new Set<string>();
  let fehlerNachVersand: string | null = null, fehlerVorVersand: string | null = null;
  LP.leadPostGmailSetzen({
    async senden(pf, i) {
      if (fehlerVorVersand) { const f = fehlerVorVersand; fehlerVorVersand = null; throw new Error(f); }
      const id = pid();
      post.push({ id, threadId: id, ordner: "sent", von: pf, an: i.an, vonName: i.vonName, betreff: i.betreff, text: i.text, html: i.html, datum: new Date() });
      if (fehlerNachVersand) { const f = fehlerNachVersand; fehlerNachVersand = null; throw new Error(f); }
      return { id, threadId: id };
    },
    async antworten(pf, ziel, i) {
      const id = pid();
      const erste = post.find((p) => p.id === ziel.id);
      post.push({ id, threadId: ziel.threadId, ordner: "sent", von: pf, an: ziel.an, vonName: i.vonName, betreff: `Re: ${erste?.betreff ?? ""}`, text: i.text, html: i.html, datum: new Date() });
      return { id, threadId: ziel.threadId };
    },
    async gesendetSuchen(_pf, an, ab) {
      const p = post.find((x) => x.ordner === "sent" && x.an === an && x.datum.getTime() >= ab.getTime() - 60_000);
      return p ? { id: p.id, threadId: p.threadId } : null;
    },
    async schonGeschrieben(an) { return handschrift.has(an); },
    async suchen(_pf, q) {
      const qq = q.toLowerCase();
      const liste = qq.includes("(from:mailer-daemon") ? post.filter((p) => p.ordner === "inbox" && /mailer-daemon|postmaster/.test(p.von))
        : /(^|\s)in:sent/.test(qq) ? post.filter((p) => p.ordner === "sent")
          // Nachbesserung: die Faden-Suche (Posteingang ohne Rückläufer — der Leser filtert selbst auf unsere Fäden).
          : qq.includes("-from:mailer-daemon") ? post.filter((p) => p.ordner === "inbox" && !/mailer-daemon|postmaster/.test(p.von))
            : post.filter((p) => p.ordner === "inbox" && qq.includes(p.von.toLowerCase()));
      return liste.map((p) => ({ id: p.id, threadId: p.threadId }));
    },
    async lesen(_pf, id) {
      const p = post.find((x) => x.id === id)!;
      return { id: p.id, threadId: p.threadId, labelIds: [], von: p.von, vonAdresse: p.von.toLowerCase(), an: p.an, betreff: p.betreff,
        messageIdHeader: `<${p.id}@example.com>`, datum: p.datum, text: p.text, snippet: p.text.slice(0, 120), autoHinweis: !!p.auto,
        antwortAn: null, references: null, anhaenge: [] } as any;
    },
    async absender() { return { name: "Justin Schwarzott", signaturHtml: "<div>Justin Schwarzott<br>Gründer, FIAON</div>", signaturText: "Justin Schwarzott\nGründer, FIAON", quelle: "attrappe" }; },
  });
  const eingang = (von: string, threadId: string, betreff: string, text: string, auto = false) => {
    const id = pid();
    post.push({ id, threadId, ordner: "inbox", von, an: JS, betreff, text, datum: new Date(), auto });
    return id;
  };
  const anAdresse = (adr: string) => post.filter((p) => p.ordner === "sent" && p.an === adr);
  const weg = async (id: number) => ((await sql`SELECT * FROM fiaon_lead_weg WHERE anfrage_id = ${id}`) as any[])[0];
  const firmaVon = async (adr: string) => Number(((await sql`SELECT id FROM fiaon_firmen_leads WHERE LOWER(email) = ${adr} ORDER BY id LIMIT 1`) as any[])[0]?.id ?? 0);
  const cockpit = async (firmaId: number, ergebnis: string) => Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_firmen_log WHERE firma_id = ${firmaId} AND ergebnis = ${ergebnis}`) as any[])[0]?.n ?? 0);
  const spaeter = (min: number) => new Date(Date.now() + min * 60_000);

  const setze = (k: string, v: string) => sql`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${k}, ${v}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  const [kal] = (await sql`INSERT INTO fiaon_agents (name, first_name, email, active, is_test_account, rolle) VALUES ('Pruef Kalender', 'Pruef', ${`kal-${LAUF}@example.com`}, TRUE, TRUE, 'agent') RETURNING id`) as any[];
  const [zst] = (await sql`INSERT INTO fiaon_agents (name, first_name, email, active, is_test_account, rolle) VALUES ('Pruef Vertrieb', 'Pruef', ${`vt-${LAUF}@example.com`}, TRUE, FALSE, 'agent') RETURNING id`) as any[];
  const [bet] = (await sql`INSERT INTO fiaon_agents (name, first_name, email, active, is_test_account, rolle) VALUES ('Pruef Betreuung', 'Pruef', ${`bt-${LAUF}@example.com`}, TRUE, FALSE, 'agent') RETURNING id`) as any[];
  const KAL = Number(kal.id), ZST = Number(zst.id), BET = Number(bet.id);
  for (const wt of [1, 2, 3, 4, 5]) await sql`INSERT INTO fiaon_agent_verfuegbarkeit (agent_id, wochentag, von, bis, aktiv) VALUES (${KAL}, ${wt}, '07:00', '20:00', TRUE), (${ZST}, ${wt}, '07:00', '20:00', TRUE)`;
  await setze("gruender_termin_agent_id", String(KAL));
  await setze("global_zustaendig_agent_id", String(ZST));
  await sql`DELETE FROM fiaon_settings WHERE key = ANY(${["global_kalender_agent_id", "global_lead_pro_tag", "global_kalender_gesamt_pro_tag", "lead_dossier_an",
    T.LEAD_POST_SCHLUESSEL.willkommenAn, T.LEAD_POST_SCHLUESSEL.nachfassAn, T.LEAD_POST_SCHLUESSEL.ab, T.LEAD_POST_SCHLUESSEL.ruheMin]})`;
  await setze("global_termin_pro_tag", "8");
  await M.metaTabellen();
  await D.leadDossierSchema();
  await LW.leadWegSchema();
  await GG.ensureGlobalGespraechSpalten();
  await LP.leadPostSchema();
  const kontakt = (n: number, over: Record<string, unknown> = {}) => ({
    name: `Lm Person${n}`, vorname: "Lm", nachname: `Person${n}`, firma: `Lm Handel ${LAUF} ${n} GmbH`, email: mail(n), telefon: nummer(n),
    paket: null, paketText: null, land: "DE", sprache: "de" as const, ...over,
  });
  const META_TEXT = "Über das Meta-Sofortformular (Prüfung).\nVorhaben: vorhaben_3\nKapitalrahmen ziel: kapitalrahmen_ziel_2\nWann starten: wann_starten_1";
  const anfrage = async (n: number, opt: { text?: string | null; over?: Record<string, unknown>; meta?: boolean } = {}) => (await G.globalAnfrageAnnehmen({
    kontakt: kontakt(n, opt.over) as any, wunschzeit: null, text: opt.text ?? null, ip: opt.meta ? "meta-sofortformular" : `198.51.100.${n % 250}`,
    ...(opt.meta ? { herkunft: { wo: "Meta-Sofortformular", quelle: "meta", autor: "Meta" } } : {}),
  })).anfrageId;
  ok(KAL > 0 && ZST > 0 && BET > 0, "Testkonten angelegt");

  abschnitt("B1 Schalter AUS (Vorgabe) — Einschalten setzt den Zählbeginn, der Altbestand bleibt still");
  const e0 = await LP.leadPostEinstellungen();
  ok(!e0.willkommenAn && !e0.nachfassAn && e0.ab === null && e0.ruheMin === 10, "Vorgabe: beide AUS, kein Zählbeginn, 10 Minuten Ruhe");
  const A0 = await anfrage(0);
  gleich((await LP.willkommenSenden(A0, { jetzt: spaeter(11) })).ergebnis, "aus", "Schalter AUS → keine Mail");
  await LP.leadPostLauf(spaeter(11)); // der erste Lauf nach dem Start schreibt den Stundenpuls
  gleich(await LP.leadPostLauf(spaeter(11)), false, "Lauf bei AUS ohne Arbeit: keine Historienzeile (nur der Stundenpuls)");
  gleich(anAdresse(mail(0)).length, 0, "Lauf bei AUS: nichts gesendet");
  const e1 = await LP.leadPostSchalten("willkommen", true);
  ok(e1.willkommenAn && !!e1.ab && Math.abs(Date.parse(e1.ab!) - Date.now()) < 60_000, "EIN → Zählbeginn = jetzt");
  const r0 = await LP.willkommenSenden(A0, { jetzt: spaeter(11) });
  ok(r0.ergebnis === "ausgelassen" && r0.grund === "Altbestand", `Anfrage vor dem Zählbeginn → still (nur das Entwurf-Skript) (${r0.grund})`);
  gleich((await weg(A0))?.willkommen_status, "ausgelassen", "… als „ausgelassen“ gemerkt");
  gleich(anAdresse(mail(0)).length, 0, "nichts gesendet");
  ok(String(await LP.leadMailHinweis(A0)).startsWith("Keine Willkommens-Mail: vor dem Zählbeginn"), "Dossier-Satz: „Keine Willkommens-Mail: vor dem Zählbeginn …“");

  abschnitt("B2 W: nach 10 Minuten Ruhe genau EINE Mail aus js@ — Link, Unterschrift, Fuß, Protokoll, Cockpit");
  const A1 = await anfrage(1, { text: "Wir liefern nach Texas und brauchen dort eine Gesellschaft." });
  ok(String(await LP.leadMailHinweis(A1)).includes("geht nach 10 Minuten Ruhe hinaus"), "Dossier-Satz vor dem Versand: „geht nach 10 Minuten Ruhe hinaus“");
  const r1a = await LP.willkommenSenden(A1, { jetzt: spaeter(2) });
  ok(r1a.ergebnis === "wartet" && /Ruhe/.test(String(r1a.grund)), "2 Minuten nach dem Eingang: wartet (Ruhe — eine Buchung über den Danke-Knopf käme sonst hinter die Mail)");
  gleich(anAdresse(mail(1)).length, 0, "noch nichts gesendet");
  const r1 = await LP.willkommenSenden(A1, { jetzt: spaeter(11) });
  gleich(r1.ergebnis, "gesendet", `nach 11 Minuten: gesendet (${r1.grund ?? ""})`);
  const w1 = anAdresse(mail(1));
  gleich(w1.length, 1, "genau EINE Mail");
  const wg1 = await weg(A1);
  const code1 = String(wg1?.code ?? "");
  ok(w1[0]?.von === JS && w1[0]?.vonName === "Justin Schwarzott" && w1[0]?.betreff === "Ihre Anfrage bei FIAON Global", "aus js@ als Justin, Betreff „Ihre Anfrage bei FIAON Global“");
  ok(code1.length === 10 && w1[0].text.includes(`https://fiaon.com/g/${code1}`) && String(w1[0].html).includes(`https://fiaon.com/g/${code1}`), "sein persönlicher Link (Scheibe 3)");
  ok(w1[0].text.includes("Sie haben uns kurz beschrieben, worum es Ihnen geht") && !w1[0].text.includes("Texas"), "Website-Nachricht: nie zitiert");
  ok(w1[0].text.includes(T.LEAD_FUSS_SATZ.de) && w1[0].text.includes("Impressum: ") && String(w1[0].html).includes("gmail_signature"), "Abmelde-Satz, Pflichtangaben, echte Unterschrift");
  ok(/[Kk]ollege Pruef Vertrieb/.test(w1[0].text) && !BANK_SATZ.test(w1[0].text) && !/\bmorgen\b/i.test(w1[0].text), "die zuständige Person als „mein Kollege“, kein Bank-Satz, nie „morgen“");
  ok(wg1?.willkommen_status === "gesendet" && !!wg1?.willkommen_am && wg1?.gmail_faden === w1[0].threadId && wg1?.gmail_erste_id === w1[0].id, "lead_weg: gesendet, Faden gemerkt");
  gleich(new Date(wg1?.nachfass_faellig).getTime(), LP.nachfassFaelligAm(new Date(wg1?.willkommen_am), 1, "DE").getTime(), "N1 fällig: nächster Werktag 10 Uhr");
  const [ml1] = (await sql`SELECT event, status, art, payload FROM fiaon_mail_log WHERE LOWER(empfaenger) = ${mail(1)} ORDER BY id DESC LIMIT 1`) as any[];
  ok(ml1?.event === "global_lead_willkommen" && ml1?.status === "versandt" && jsonLesen(ml1?.payload)?.versandweg === "google", "Versandprotokoll: global_lead_willkommen, versandweg google (der Brevo-Abgleich lässt sie aus)");
  gleich(Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_lead_post WHERE anfrage_id = ${A1} AND art = 'willkommen'`) as any[])[0]?.n), 1, "fiaon_lead_post: eine Zeile");
  const F1 = await firmaVon(mail(1));
  gleich(await cockpit(F1, "lead_mail"), 1, "Cockpit: „Willkommens-Mail von Justin“");
  const r1b = await LP.willkommenSenden(A1, { jetzt: spaeter(12) });
  ok(r1b.ergebnis === "ausgelassen" && anAdresse(mail(1)).length === 1, "zweiter Aufruf: nichts (schon gesendet)");
  ok(String(await LP.leadMailHinweis(A1)).startsWith("Willkommens-Mail von dir (js@) mit Terminlink ist raus"), "Dossier-Satz danach: „ist raus“");

  abschnitt("B3 Kein zweites Willkommen: zweiter Eingang derselben Adresse, Handmail");
  const A1b = await anfrage(1);
  const r1c = await LP.willkommenSenden(A1b, { jetzt: spaeter(11) });
  ok(r1c.ergebnis === "ausgelassen" && anAdresse(mail(1)).length === 1, `zweiter Eingang derselben Adresse → kein zweites Willkommen (${r1c.grund})`);
  // Nachbesserung (Gutachten Lead-Sicht, Mangel 8): die neuere Anfrage derselben Adresse beendet den Nachfass der älteren.
  const lage1b = await LP.leadLageLesen(A1);
  ok(!!lage1b?.stopp.neuere && T.leadStoppGrund(lage1b.stopp) === "neuere_anfrage", "eine neuere Anfrage derselben Adresse → Stopp „neuere Anfrage“ für die ältere");
  // Für den Rest des Prüfstands gilt wieder die erste Anfrage (die zweite zählt als Test-Eingang).
  await sql`UPDATE fiaon_anfragen SET ist_test = TRUE WHERE id = ${A1b}`;
  const A3 = await anfrage(3);
  handschrift.add(mail(3));
  const r3 = await LP.willkommenSenden(A3, { jetzt: spaeter(11) });
  ok(r3.ergebnis === "ausgelassen" && r3.grund === "Handmail" && anAdresse(mail(3)).length === 0, "Justin schrieb in 14 Tagen schon von Hand → kein Willkommen");

  abschnitt("B4 Buchung in der Ruhezeit (Meta-Lead über seinen Link) → kein Willkommen; die Bestätigung trägt SEINE Sätze");
  const A5 = await anfrage(5, { meta: true, text: META_TEXT, over: { firma: "Lm Person5 (Firma noch offen)" } });
  const lage5 = await LP.leadLageLesen(A5);
  ok(lage5?.kanal === "meta" && lage5.antworten.map((a) => a.code).join(",") === "vorhaben_3,kapitalrahmen_ziel_2,wann_starten_1", "Meta-Lead: seine Antworten mit Codes gelesen");
  const link5 = await LW.leadCodeSichern(A5);
  const angebot = await G.globalAngebotLaden();
  const tag = angebot.tage[0];
  const b5 = tag ? await G.globalTerminBuchen({ kontakt: kontakt(5, { firma: "Lm Person5 (Firma noch offen)" }) as any, tag: tag.tag, zeit: tag.zeiten[0], thema: null, code: link5!.code }) : ({ ok: false, error: "kein Tag" } as any);
  ok(b5.ok, `Buchung über den persönlichen Link: ${b5.ok ? "ok" : b5.error}`);
  const r5 = await LP.willkommenSenden(A5, { jetzt: spaeter(11) });
  ok(r5.ergebnis === "ausgelassen" && /Termin/.test(String(r5.grund)) && anAdresse(mail(5)).length === 0, `gebucht → kein Willkommen (${r5.grund})`);
  gleich((await weg(A5))?.stopp_grund, "termin", "Stopp „termin“ gemerkt");
  const [bm5] = (await sql`SELECT payload FROM fiaon_mail_log WHERE LOWER(empfaenger) = ${mail(5)} AND event = 'global_termin' ORDER BY id DESC LIMIT 1`) as any[];
  const p5 = jsonLesen(bm5?.payload) ?? {};
  ok(String(p5.angaben_satz ?? "").startsWith("Ihre Angaben aus dem Formular liegen uns vor. Sie möchten so bald wie möglich beides angehen") && !/\d|\$|€/.test(String(p5.angaben_satz)), "Bestätigung: „Ihre Angaben liegen uns vor“ + sein Vorhaben in einem Satz, ohne Betrag");
  ok(p5.antwort_an === "js@fiaon.com", "Bestätigung eines Lead-Gesprächs: Antworten an Justin (antwort_an in der Nutzlast)");
  ok(p5.firma === "" && p5.paket === "", "Bestätigung: Platzhalter-Firma und fehlender Paketwunsch → leer (die Zeilen entfallen)");

  abschnitt("B5 Unklarer Versand → der Gesendet-Ordner entscheidet (nie ein blinder zweiter Versand); Postfach gestört → kein Versuch verbraucht");
  const A6 = await anfrage(6);
  fehlerNachVersand = "socket hang up";
  const r6 = await LP.willkommenSenden(A6, { jetzt: spaeter(11) });
  ok(r6.ergebnis === "unklar" && anAdresse(mail(6)).length === 1, "Netz bricht NACH dem Versand ab → „unklar“");
  const wg6 = await weg(A6);
  ok(wg6?.willkommen_status === "unklar" && !!wg6?.willkommen_laeuft && !wg6?.willkommen_am, "… willkommen_laeuft bleibt (der Abgleich entscheidet)");
  const r6b = await LP.willkommenSenden(A6, { jetzt: spaeter(12) });
  ok(r6b.ergebnis === "wartet" && anAdresse(mail(6)).length === 1, "nächster Versuch: wartet — kein zweiter Versand");
  await sql`UPDATE fiaon_lead_weg SET willkommen_laeuft = NOW() - INTERVAL '16 minutes' WHERE anfrage_id = ${A6}`;
  await LP.leadPostLauf(spaeter(13));
  const wg6b = await weg(A6);
  ok(wg6b?.willkommen_status === "gesendet" && !!wg6b?.willkommen_am && wg6b?.gmail_erste_id === anAdresse(mail(6))[0].id && anAdresse(mail(6)).length === 1, "Abgleich: im Gesendet-Ordner gefunden → nachgebucht, genau eine Mail");
  const A6b = await anfrage(16);
  fehlerVorVersand = "HTTP 429 rateLimitExceeded";
  const r16 = await LP.willkommenSenden(A6b, { jetzt: spaeter(11) });
  const wg16 = await weg(A6b);
  ok(r16.ergebnis === "wartet" && Number(wg16?.willkommen_versuche) === 0 && !wg16?.willkommen_laeuft && anAdresse(mail(16)).length === 0, "Postfach gestört (429) → wartet, kein Versuch verbraucht");
  const r16b = await LP.willkommenSenden(A6b, { jetzt: spaeter(12) });
  ok(r16b.ergebnis === "gesendet" && anAdresse(mail(16)).length === 1, "nächster Lauf: gesendet");

  abschnitt("B6 N1: nächster Werktag ~10 Uhr, im selben Faden — Schalter, Fälligkeit, Budget");
  // Das Willkommen liegt einen Tag zurück (Frequenzbremse und Budget zählen echte Zeit).
  await sql`UPDATE fiaon_mail_log SET created_at = created_at - INTERVAL '26 hours' WHERE LOWER(empfaenger) = ${mail(1)} AND event = 'global_lead_willkommen'`;
  const f1 = new Date((await weg(A1)).nachfass_faellig);
  const JN1 = new Date(f1.getTime() + 30 * 60_000);
  gleich((await LP.nachfassSenden(A1, { jetzt: JN1 })).ergebnis, "aus", "Nachfass-Schalter AUS (Vorgabe) → nichts");
  await LP.leadPostSchalten("nachfass", true);
  const vor = await LP.nachfassSenden(A1, { jetzt: new Date(f1.getTime() - 60_000) });
  ok(vor.ergebnis === "wartet" && vor.grund === "noch nicht fällig", "vor der Fälligkeit: wartet");
  // Nachbesserung (Gutachten Lead-Sicht, Mangel 5): W hat Daniels Anruf angekündigt, im Cockpit steht noch keiner → N1 wartet
  // EINMAL einen Werktag (keine zweite Zusage vor dem Anruf); danach geht er.
  const versch = await LP.nachfassSenden(A1, { jetzt: JN1 });
  ok(versch.ergebnis === "wartet" && /angekündigte Anruf fehlt/.test(String(versch.grund)) && anAdresse(mail(1)).length === 1, `angekündigter Anruf fehlt → N1 einen Werktag später (${versch.grund})`);
  ok(!!(await weg(A1))?.nachfass_verschoben_am, "… einmal gemerkt (nachfass_verschoben_am)");
  await sql`UPDATE fiaon_lead_weg SET nachfass_faellig = ${f1} WHERE anfrage_id = ${A1}`;
  const n1 = await LP.nachfassSenden(A1, { jetzt: JN1 });
  ok(n1.ergebnis === "gesendet" && n1.stufe === 1, `N1 gesendet (${n1.grund ?? ""})`);
  const s1 = anAdresse(mail(1));
  ok(s1.length === 2 && s1[1].threadId === s1[0].threadId && s1[1].betreff === "Re: Ihre Anfrage bei FIAON Global", "N1 im selben Faden (Re:)");
  ok(s1[1].text.includes("kurz nachgefragt, ob meine Nachricht") && s1[1].text.includes(`https://fiaon.com/g/${code1}`), "N1: die Nachfrage + derselbe Link");
  const wgn = await weg(A1);
  const mind2 = GL.berlinZeit(new Date(wgn.nachfass_faellig));
  ok(Number(wgn.nachfass_stufe) === 1 && new Date(wgn.nachfass_faellig).getTime() >= LP.nachfassFaelligAm(new Date(wgn.willkommen_am), 2, "DE").getTime() && mind2.stunde === 10, "Stufe 1, N2 fällig frühestens +3 Werktage (und zwei Werktage nach N1) um 10 Uhr");
  const [ml1n] = (await sql`SELECT event FROM fiaon_mail_log WHERE LOWER(empfaenger) = ${mail(1)} ORDER BY id DESC LIMIT 1`) as any[];
  gleich(ml1n?.event, "global_lead_nachfass", "Versandprotokoll: global_lead_nachfass");
  // Budget: eine Lead-Mail am selben (Berliner) Tag → die nächste rückt einen Werktag weiter, nie verloren.
  await sql`UPDATE fiaon_mail_log SET created_at = ${JN1} WHERE LOWER(empfaenger) = ${mail(1)} AND event = 'global_lead_nachfass'`;
  await sql`UPDATE fiaon_lead_weg SET nachfass_faellig = ${new Date(JN1.getTime() + 60_000)} WHERE anfrage_id = ${A1}`;
  const nb = await LP.nachfassSenden(A1, { jetzt: new Date(JN1.getTime() + 5 * 60_000) });
  ok(nb.ergebnis === "wartet" && /heute schon/.test(String(nb.grund)), `Budget: höchstens eine Lead-Mail am Tag → wartet (${nb.grund})`);
  const wgb = await weg(A1);
  const naechster = T.werktagPlus(GL.berlinZeit(JN1).iso, 1, LP.feiertagFuer("DE"));
  ok(GL.berlinZeit(new Date(wgb.nachfass_faellig)).iso === naechster && GL.berlinZeit(new Date(wgb.nachfass_faellig)).stunde === 10, "… und rückt einen Werktag weiter (10 Uhr)");
  gleich(anAdresse(mail(1)).length, 2, "keine dritte Mail");

  abschnitt("B7 Antwort in js@ → Cockpit-Zeile, Nachfass-Stopp, Meldung im Dossier-Faden, Rückruf-Auftrag mit Wunschzeit");
  // Der Leser läuft nur mit Willkommen AN, Zählbeginn und Not-Aus AN (Gutachten Technik, Mangel 1).
  await LP.leadPostSchalten("antworten", false);
  eingang(mail(1), s1[0].threadId, "Re: Ihre Anfrage bei FIAON Global", "Kurz vorab: ich melde mich.");
  gleich((await LP.leadAntwortenLesen()).gelesen, 0, "Not-Aus „Antworten lesen“ AUS → der Leser liest nichts");
  post.splice(post.length - 1, 1);
  await LP.leadPostSchalten("antworten", true);
  // Daniels Anruf-Auftrag zu Anfrage 1 ist erledigt (sonst hinge die Antwort als Beitrag an ihm — Fall unten).
  await sql`UPDATE fiaon_betreiber_todos SET status = 'erledigt' WHERE schluessel = ${`global-anfrage:${A1}`}`;
  meldungen.length = 0;
  const aId = eingang(mail(1), s1[0].threadId, "Re: Ihre Anfrage bei FIAON Global",
    "Guten Tag Herr Schwarzott,\n\npasst Ihnen Mittwoch 14 Uhr?\n\nViele Grüße\nLm Person1\n\nAm Do., 05.11.2026 um 10:00 schrieb Justin Schwarzott:\n> vielen Dank für Ihre Anfrage");
  const ae = await LP.leadAntwortenLesen();
  ok(ae.antworten === 1 && ae.abmeldungen === 0 && ae.vonHand === 0, `eine Antwort erkannt (${JSON.stringify(ae)})`);
  const wga = await weg(A1);
  ok(!!wga.antwort_am && wga.stopp_grund === "antwort" && wga.nachfass_faellig === null, "antwort_am, Stopp „antwort“, kein Nachfass mehr fällig");
  void aId;
  const [au] = (await sql`SELECT titel, text, zustaendig_agent_id FROM fiaon_betreiber_todos WHERE schluessel = ${`global-antwort:${A1}`}`) as any[];
  ok(Number(au?.zustaendig_agent_id) === ZST && /Wunschzeit Mittwoch/.test(String(au?.titel)), `Rückruf-Auftrag an die zuständige Person — mit der erkannten Wunschzeit (${au?.titel})`);
  ok(/die Plattform antwortet nie selbst/.test(String(au?.text)) && !/Am Do\./.test(String(au?.text)), "Auftrag: Auszug ohne das Zitat, die Plattform antwortet nie selbst");
  ok(meldungen.length === 1 && /ANTWORT DES LEADS/.test(String(meldungen[0]?.text)) && !/Am Do\./.test(String(meldungen[0]?.text)), "Meldung an Justin — kurz, keine Aufgabe");
  gleich(await cockpit(F1, "antwort"), 1, "Cockpit: „Der Lead hat Justin geantwortet“");
  const nach = await LP.nachfassSenden(A1, { jetzt: new Date(JN1.getTime() + 7 * 86_400_000) });
  ok(nach.ergebnis === "ausgelassen" && anAdresse(mail(1)).length === 2, "kein N2 nach der Antwort");
  gleich((await LP.leadAntwortenLesen()).antworten, 0, "dieselbe Antwort nie zweimal (gmail_id)");
  // Nachbesserung (Gutachten Technik Mangel 1, Lead-Sicht Mangel 1): EIN Auftrag je Anfrage, die Meldung an Justin nur einmal.
  meldungen.length = 0;
  eingang(mail(1), s1[0].threadId, "Re: Ihre Anfrage bei FIAON Global", "Und noch eine Frage: geht es auch ohne Notar?");
  gleich((await LP.leadAntwortenLesen()).antworten, 1, "zweite Antwort desselben Leads gelesen");
  gleich(Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_betreiber_todos WHERE schluessel LIKE 'global-antwort:%' AND titel LIKE ${`%Lm Handel ${LAUF} 1 GmbH%`}`) as any[])[0]?.n), 1, "… und weiter GENAU EIN Rückruf-Auftrag (die zweite Mail hängt sich an)");
  gleich(meldungen.length, 0, "… keine zweite Meldung an Justin (die Mails liegen ohnehin bei ihm)");
  // Antwort im Faden von einer anderen Adresse (Gutachten Technik, Mangel 12 b).
  eingang(`assistenz-${LAUF}@${DOM}`, s1[0].threadId, "Re: Ihre Anfrage bei FIAON Global", "Ich bin die Assistenz von Herrn Person1 — passt auch Freitag?");
  gleich((await LP.leadAntwortenLesen()).antworten, 1, "eine Antwort im Faden von einer anderen Adresse wird erkannt");
  // Justin antwortet selbst im Faden → der offene Rückruf-Auftrag entfällt (Lead-Sicht, Mangel 1 Nr. 5).
  post.push({ id: pid(), threadId: s1[0].threadId, ordner: "sent", von: JS, an: mail(1), betreff: "Re: Ihre Anfrage bei FIAON Global", text: "Gern, ich rufe Sie Mittwoch an. Justin", datum: new Date() });
  await LP.leadAntwortenLesen();
  gleich(((await sql`SELECT status FROM fiaon_betreiber_todos WHERE schluessel = ${`global-antwort:${A1}`}`) as any[])[0]?.status, "erledigt", "Justin schreibt selbst im Faden → der Rückruf-Auftrag schließt sich");
  // Altbestand (vor dem Zählbeginn, ohne Willkommen): der Leser liest seine Mails nie.
  eingang(mail(0), pid(), "Frage", "Ich hatte vor einer Weile angefragt — wie ist der Stand?");
  const alt0 = await LP.leadAntwortenLesen();
  ok(alt0.antworten === 0 && Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_betreiber_todos WHERE schluessel = ${`global-antwort:${A0}`}`) as any[])[0]?.n) === 0, "Altbestand: keine Antwort gelesen, kein Auftrag (Gutachten Technik, Mangel 1)");
  // Termin: eine Antwort auf die Bestätigung („Danke, bis Donnerstag“) legt keinen Rückruf-Auftrag an.
  meldungen.length = 0;
  eingang(mail(5), pid(), "Re: Ihr Gespräch zu FIAON Global", "Danke, bis Donnerstag!");
  gleich((await LP.leadAntwortenLesen()).antworten, 1, "Antwort eines Leads mit Termin gelesen");
  gleich(Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_betreiber_todos WHERE schluessel = ${`global-antwort:${A5}`}`) as any[])[0]?.n), 0, "… kein Rückruf-Auftrag (er hat schon ein Gespräch)");
  ok(meldungen.length === 1 && /schon ein Gespräch bei dir/.test(String(meldungen[0]?.text)), "… Justin erfährt es (betrifft vermutlich Verschieben oder die Nummer)");
  // Offener Anruf-Auftrag: die Antwort hängt sich an DIESEN (mit Wunschzeit), kein zweiter Auftrag.
  eingang(mail(16), anAdresse(mail(16))[0].threadId, "Re: Ihre Anfrage bei FIAON Global", "Gern telefonisch, am besten Mittwoch 15 Uhr.");
  gleich((await LP.leadAntwortenLesen()).antworten, 1, "Antwort bei offenem Anruf-Auftrag gelesen");
  gleich(Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_betreiber_todos WHERE schluessel = ${`global-antwort:${A6b}`}`) as any[])[0]?.n), 0, "… kein zweiter Auftrag");
  const [offenA] = (await sql`SELECT id, faellig_am::text AS f FROM fiaon_betreiber_todos WHERE schluessel = ${`global-anfrage:${A6b}`}`) as any[];
  const [beitragA] = (await sql`SELECT COUNT(*)::int AS n FROM fiaon_betreiber_todo_beitraege WHERE todo_id = ${offenA?.id ?? 0} AND text LIKE '%Wunschzeit Mittwoch%'`.catch(() => [{ n: -1 }])) as any[];
  ok(Number(beitragA?.n) >= 1, `… die Antwort steht mit der Wunschzeit am offenen Anruf-Auftrag (${beitragA?.n}, fällig ${offenA?.f})`);

  abschnitt("B8 „keine Mails“ → Sperre, kein Rückruf; Rückläufer → Stopp; Justin schreibt selbst → Stopp");
  const A7 = await anfrage(7);
  gleich((await LP.willkommenSenden(A7, { jetzt: spaeter(11) })).ergebnis, "gesendet", "W an Lead 7");
  meldungen.length = 0;
  const id7 = eingang(mail(7), anAdresse(mail(7))[0].threadId, "Re: Ihre Anfrage bei FIAON Global", "Bitte keine Mails mehr.\n\nGruß\nLm");
  const ae7 = await LP.leadAntwortenLesen();
  ok(ae7.abmeldungen === 1 && ae7.antworten === 0, `Abmeldung erkannt (${JSON.stringify(ae7)})`);
  const wg7 = await weg(A7);
  ok(!!wg7.abgemeldet_am && wg7.stopp_grund === "abgemeldet" && (await LP.leadLageLesen(A7))?.stopp.abgemeldet, "abgemeldet_am, Stopp „abgemeldet“, die Lage kennt es");
  gleich(Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_betreiber_todos WHERE schluessel = ${`global-antwort:${id7}`}`) as any[])[0]?.n), 0, "Abmeldung: kein Rückruf-Auftrag");
  ok(meldungen.some((m) => /ABMELDUNG/.test(String(m.text))), "Meldung an Justin: ABMELDUNG");
  const A8 = await anfrage(8);
  gleich((await LP.willkommenSenden(A8, { jetzt: spaeter(11) })).ergebnis, "gesendet", "W an Lead 8");
  meldungen.length = 0;
  eingang("mailer-daemon@googlemail.com", anAdresse(mail(8))[0].threadId, "Delivery Status Notification (Failure)",
    `Address not found\n\nYour message wasn't delivered to ${mail(8)} because the address couldn't be found, or is unable to receive mail.`, true);
  const ae8 = await LP.leadAntwortenLesen();
  ok(ae8.ruecklaeufer === 1, `Rückläufer erkannt (${JSON.stringify(ae8)})`);
  ok((await weg(A8))?.stopp_grund === "unzustellbar" && (await cockpit(await firmaVon(mail(8)), "ruecklaeufer")) === 1 && meldungen.some((m) => /RÜCKLÄUFER/.test(String(m.text))), "Stopp „unzustellbar“, Cockpit-Zeile, Meldung an Justin");
  const A9 = await anfrage(9);
  gleich((await LP.willkommenSenden(A9, { jetzt: spaeter(11) })).ergebnis, "gesendet", "W an Lead 9");
  post.push({ id: pid(), threadId: anAdresse(mail(9))[0].threadId, ordner: "sent", von: JS, an: mail(9), betreff: "Re: Ihre Anfrage bei FIAON Global", text: "Guten Tag, ich rufe Sie gleich an. Justin", datum: new Date() });
  const ae9 = await LP.leadAntwortenLesen();
  ok(ae9.vonHand === 1 && (await weg(A9))?.stopp_grund === "von_hand", `Justin schreibt selbst im Faden → Stopp „von_hand“ (${JSON.stringify(ae9)}); seine automatischen Mails zählen nicht`);

  // Nachbesserung (Gutachten Sicherheit, Mangel 6): „kein Interesse“ ist eine schriftliche Absage — kein Anruf mehr.
  const A13 = await anfrage(13);
  gleich((await LP.willkommenSenden(A13, { jetzt: spaeter(11) })).ergebnis, "gesendet", "W an Lead 13");
  eingang(mail(13), anAdresse(mail(13))[0].threadId, "Re: Ihre Anfrage bei FIAON Global", "Kein Interesse.\n\nGruß");
  const ae13 = await LP.leadAntwortenLesen();
  ok(ae13.abmeldungen === 1, `Absage erkannt (${JSON.stringify(ae13)})`);
  const [au13] = (await sql`SELECT status FROM fiaon_betreiber_todos WHERE schluessel = ${`global-anfrage:${A13}`}`) as any[];
  const [f13] = (await sql`SELECT status FROM fiaon_firmen_leads WHERE id = ${await firmaVon(mail(13))}`) as any[];
  ok(au13?.status === "erledigt" && f13?.status === "kein_interesse", `schriftliche Absage: Daniels Anruf-Auftrag geschlossen, Firma „kein Interesse“ (${au13?.status}, ${f13?.status})`);
  ok((await cockpit(await firmaVon(mail(13)), "abgesagt")) === 1, "Cockpit: „Nicht anrufen — schriftlich abgesagt“");
  // Die Abmelde-Mail des Mailprogramms (List-Unsubscribe, Betreff „Stopp“, Automatik-Kennung) — nur keine Mails, anrufen erlaubt.
  const A14 = await anfrage(14);
  gleich((await LP.willkommenSenden(A14, { jetzt: spaeter(11) })).ergebnis, "gesendet", "W an Lead 14");
  eingang(mail(14), pid(), "Stopp", "This message was automatically generated by Gmail.", true);
  const ae14 = await LP.leadAntwortenLesen();
  ok(ae14.abmeldungen === 1 && ae14.automatisch === 0, `Abmelde-Mail des Mailprogramms → Abmeldung, nicht „automatisch“ (${JSON.stringify(ae14)})`);
  ok((await weg(A14))?.stopp_grund === "abgemeldet" && ((await sql`SELECT status FROM fiaon_betreiber_todos WHERE schluessel = ${`global-anfrage:${A14}`}`) as any[])[0]?.status !== "erledigt", "… keine Lead-Mail mehr, Daniels Anruf-Auftrag bleibt offen (anrufen erlaubt)");

  abschnitt("B9 Privatkunden-Weiche: Beschwerde → Leitung, Privatkunde → Betreuer, Bestandskunde → eigene Fassung");
  const A10 = await anfrage(10, { text: "Seit Wochen meldet sich niemand bei mir. Das ist eine Frechheit, ich will mein Geld zurück." });
  const [an10] = (await sql`SELECT status, zustaendig_agent_id FROM fiaon_anfragen WHERE id = ${A10}`) as any[];
  ok(an10?.status === "privat" && an10?.zustaendig_agent_id == null, "Beschwerde → Stand „privat“, niemandem aus dem Vertrieb zugeteilt");
  gleich(await firmaVon(mail(10)), 0, "kein Firmen-Lead (nicht in Daniels Liste)");
  const [au10] = (await sql`SELECT titel, zustaendig_agent_id FROM fiaon_betreiber_todos WHERE schluessel = ${`global-anfrage:${A10}`}`) as any[];
  ok(/^Beschwerde über das Global-Formular/.test(String(au10?.titel)) && au10?.zustaendig_agent_id == null, "Auftrag „Beschwerde …“ an die Leitung — nie an Daniel");
  ok(!(await LW.globalLeadAbsender(mail(10))), "Mara-Weiche 0c greift nicht (der Privat-Weg ist kein Business-Lead)");
  const r10 = await LP.willkommenSenden(A10, { jetzt: spaeter(11) });
  ok(r10.ergebnis === "ausgelassen" && anAdresse(mail(10)).length === 0, "keine Mail von Justin");
  ok(String(await LP.leadMailHinweis(A10)).startsWith("Privat-Weg"), "Dossier-Satz: Privat-Weg");
  const [p11] = (await sql`INSERT INTO fiaon_persons (person_ref, primary_email, assigned_agent_id) VALUES (${`LM-${LAUF}-P11`}, ${mail(11)}, ${BET}) RETURNING id`) as any[];
  await sql`INSERT INTO fiaon_applications (ref, email, payment_reference, payment_status, type, person_id) VALUES (${`LM-${LAUF}-11`}, ${mail(11)}, ${`LM${LAUF}11`}, 'paid', 'private', ${Number(p11.id)})`;
  const A11 = await anfrage(11, { text: "Ich habe eine Frage zu meiner Kreditkarte.", over: { firma: "Privatperson · Lm Person11" } });
  const [an11] = (await sql`SELECT status FROM fiaon_anfragen WHERE id = ${A11}`) as any[];
  const [au11] = (await sql`SELECT titel, zustaendig_agent_id FROM fiaon_betreiber_todos WHERE schluessel = ${`global-anfrage:${A11}`}`) as any[];
  ok(an11?.status === "privat" && /^Privatkunde schreibt über das Global-Formular/.test(String(au11?.titel)) && Number(au11?.zustaendig_agent_id) === BET, `Privatkundin ohne Global-Interesse → ihr Betreuer (${au11?.zustaendig_agent_id})`);
  gleich(await firmaVon(mail(11)), 0, "kein Firmen-Lead");
  await sql`INSERT INTO fiaon_applications (ref, email, payment_reference, payment_status, type) VALUES (${`LM-${LAUF}-12`}, ${mail(12)}, ${`LM${LAUF}12`}, 'pending', 'private')`;
  const A12 = await anfrage(12, { over: { paketText: "Global Struktur", paket: GLOBAL_PAKETE[0].key } });
  const [an12] = (await sql`SELECT COALESCE(status, 'neu') AS status FROM fiaon_anfragen WHERE id = ${A12}`) as any[];
  ok(an12?.status !== "privat" && (await firmaVon(mail(12))) > 0, "Bestandskunde MIT Global-Interesse → bleibt Global-Lead (Firmen-Cockpit)");
  gleich((await LP.willkommenSenden(A12, { jetzt: spaeter(11) })).ergebnis, "gesendet", "W an den Bestandskunden");
  // E-556 Runde 2 (08.12.2026): vorher „Sie interessieren sich für Global Struktur.“ (alter Paketname) → nachher der neutrale Satz.
  ok(anAdresse(mail(12))[0]?.text.includes("Schön, dass Sie sich auch für FIAON Global interessieren") && anAdresse(mail(12))[0]?.text.includes("Sie möchten wissen, wie FIAON Global für Sie funktioniert.")
    && !anAdresse(mail(12))[0]?.text.includes("Global Struktur"), "eigene Fassung „Bestandskunde“ — kein alter Paketname mehr (der neutrale Satz)");

  abschnitt("B10 Info-Mail nach dem Anruf: nie bei Termin, N1 übernimmt „nicht erreicht“, nach „erreicht“ kein Tagesdeckel");
  const u0 = await LP.infoMailUrteil({ email: `kalt-${LAUF}@${DOM}`, telefon: null }, null);
  ok(!u0.lead && !u0.sperre && u0.art === "neutral", "Kaltakquise ohne Anruf: wie bisher, neutraler Einstieg");
  gleich(u0.land, null, "Kaltakquise ohne Anfrage: kein Land aus einer Lead-Lage (E-556 Runde 2)");
  const u5 = await LP.infoMailUrteil({ email: mail(5), telefon: null }, "erreicht_interesse");
  ok(u5.lead && /Gespräch \(Termin\)/.test(String(u5.sperre)), "Lead mit Termin: keine Info-Mail (die Bestätigung hat er)");
  const u10 = await LP.infoMailUrteil({ email: mail(10), telefon: null }, "erreicht_interesse");
  ok(!u10.lead && !u10.sperre, "Privat-Weg: kein Business-Lead → die Info-Mail ist dort kein Thema der Lead-Regeln");
  const u12 = await LP.infoMailUrteil({ email: mail(12), telefon: null }, "nicht_erreicht");
  ok(u12.lead && /Nachfass-Mail übernimmt/.test(String(u12.sperre)), "„nicht erreicht“ bei laufendem Nachfass: N1 übernimmt — keine zweite Mail");
  const u12b = await LP.infoMailUrteil({ email: mail(12), telefon: null }, "erreicht_interesse");
  ok(u12b.lead && !u12b.sperre && u12b.art === "erreicht" && /^https:\/\/fiaon\.com\/g\/[A-Za-z0-9]{10}$/.test(String(u12b.link)), "nach „erreicht“: erlaubt (er hat darum gebeten — kein Tagesdeckel), mit seinem Link");
  gleich(u12b.land, "DE", "Info-Mail-Urteil: das Land der Anfrage aus der Lead-Lage (E-556 Runde 2, für die Info-Mail-Route)");
  const u12c = await LP.infoMailUrteil({ email: mail(12), telefon: null }, null);
  ok(u12c.lead && /Mail-Budget/.test(String(u12c.sperre)), "ohne Anruf am Tag des Willkommens: Tagesdeckel");
  await LP.infoMailVermerken(A12, mail(12), "FIAON Global — die Unterlagen zu unserem Gespräch");
  const [ml12] = (await sql`SELECT event FROM fiaon_mail_log WHERE LOWER(empfaenger) = ${mail(12)} ORDER BY id DESC LIMIT 1`) as any[];
  ok((await weg(A12))?.stopp_grund === "info_mail" && ml12?.event === "global_info", "nach der Info-Mail: Nachfass gestoppt, Protokoll global_info");

  abschnitt("B11 Wer anruft — mit dem Abwesenheits-Stand");
  const lz = { zustaendig: { id: ZST, name: "Pruef Vertrieb", weiblich: false }, letzterAnruf: null, land: "DE" };
  gleich((await LP.rufLageFuer(lz, new Date("2026-11-09T09:00:00Z"))).art, "heute", "Montag 10 Uhr: heute");
  const rn = await LP.rufLageFuer(lz, new Date("2026-11-07T22:00:00Z"));
  ok(rn.art === "ab" && GL.berlinZeit(rn.abTag!).iso === "2026-11-09", "Samstagnacht: Montag ab 9 Uhr");
  const rf = await LP.rufLageFuer(lz, new Date("2026-11-09T05:00:00Z"));
  ok(rf.art === "ab" && GL.berlinZeit(rf.abTag!).iso === "2026-11-09", "Montag 6 Uhr: heute ab 9 Uhr (mit Wochentag)");
  const rs = await LP.rufLageFuer(lz, new Date("2026-11-09T16:30:00Z"));
  ok(rs.art === "ab" && GL.berlinZeit(rs.abTag!).iso === "2026-11-10", "Montag 17:30: Dienstag");
  const rw = await LP.rufLageFuer(lz, new Date("2026-12-24T16:00:00Z"));
  ok(rw.art === "ab" && GL.berlinZeit(rw.abTag!).iso === "2026-12-28", "Heiligabend 17 Uhr: Montag nach Weihnachten");
  gleich((await LP.rufLageFuer({ ...lz, letzterAnruf: { ergebnis: "nicht_erreicht", am: new Date(), wer: null } }, new Date())).art, "versucht", "schon angerufen, nicht erreicht: „versucht“");
  gleich((await LP.rufLageFuer({ ...lz, zustaendig: null }, new Date())).kollege, null, "niemand zuständig: „wir“");

  abschnitt("B12 Die Läufe: lead_post (Willkommen) und lead_nachfass (Fenster)");
  const A15 = await anfrage(15);
  const lauf1 = await LP.leadPostLauf(spaeter(11));
  ok(lauf1 === true && anAdresse(mail(15)).length === 1, "lead_post: das Willkommen der neuen Anfrage, eine Historienzeile");
  await LP.leadPostLauf(spaeter(12));
  gleich(anAdresse(mail(15)).length, 1, "zweiter Lauf: nichts doppelt");
  const SA = new Date(Date.parse(`${T.werktagPlus(GL.berlinZeit(new Date()).iso, 1, () => false)}T09:00:00Z`));
  const samstag = (() => { let d = new Date(); for (let i = 0; i < 8 && GL.berlinZeit(d).tag !== 6; i++) d = new Date(d.getTime() + 86_400_000); return new Date(Date.parse(`${GL.berlinZeit(d).iso}T09:00:00Z`)); })();
  const nls = await LP.leadNachfassLauf(samstag);
  ok(nls.versandt === 0 && (nls.faellig === 0 || /außerhalb/.test(String(nls.grund))), `Samstag: nichts (außerhalb Mo–Fr 9–18 Uhr) (${JSON.stringify(nls)})`);
  void SA;
  const naechsterWerktag = new Date(LP.nachfassFaelligAm(new Date(), 1, "DE").getTime() + 30 * 60_000);
  const vorN = anAdresse(mail(15)).length;
  const gestoppt = [7, 8, 9, 12].map((n) => anAdresse(mail(n)).length);
  // Nachbesserung (Gutachten Lead-Sicht, Mangel 5): kein eingetragener Anruf → jeder N1 wartet EINMAL einen Werktag.
  const nlw0 = await LP.leadNachfassLauf(naechsterWerktag);
  ok(nlw0.versandt === 0 && nlw0.faellig >= 1 && anAdresse(mail(15)).length === vorN, `nächster Werktag: der angekündigte Anruf fehlt → N1 wartet einen Werktag (${JSON.stringify(nlw0)})`);
  await sql`UPDATE fiaon_lead_weg SET nachfass_faellig = ${new Date(naechsterWerktag.getTime() - 60_000)} WHERE nachfass_verschoben_am IS NOT NULL AND stopp_am IS NULL AND nachfass_stufe = 0 AND nachfass_faellig IS NOT NULL`;
  const nlw = await LP.leadNachfassLauf(naechsterWerktag);
  ok(nlw.faellig >= 1 && nlw.versandt === nlw.faellig && anAdresse(mail(15)).length === vorN + 1, `einen Werktag später: alle fälligen N1 gehen hinaus (${JSON.stringify(nlw)})`);
  gleich([7, 8, 9, 12].map((n) => anAdresse(mail(n)).length).join(","), gestoppt.join(","), "gestoppte Leads (abgemeldet, Rückläufer, von Hand, Info-Mail) bekommen keinen Nachfass");
  await LP.leadPostSchalten("nachfass", false);
  const aus = await LP.leadNachfassLauf(naechsterWerktag);
  ok(aus.aus && aus.versandt === 0, "Nachfass AUS → der Lauf meldet „aus“, sendet nichts");

  abschnitt("B13 „nicht erreicht“ beim Lead-Gespräch: der persönliche Link (vorausgefüllt)");
  if (b5.ok) {
    await GG.globalNichtErreichtSenden(b5.terminId);
    const [ne] = (await sql`SELECT payload FROM fiaon_mail_log WHERE LOWER(empfaenger) = ${mail(5)} AND event = 'global_nicht_erreicht' ORDER BY id DESC LIMIT 1`) as any[];
    const pne = jsonLesen(ne?.payload) ?? {};
    ok(String(pne.link_kalender ?? "").endsWith(`/g/${link5!.code}`), `Knopf „Neue Zeit wählen“ = sein Link (${pne.link_kalender})`);
  } else ok(false, "B13 braucht die Buchung aus B4");

  abschnitt("B14 Vorschau (Lead-Motor) und das Entwurf-Skript (--lokal): sendet nichts, ändert nichts");
  for (const art of ["willkommen", "n1", "n2", "n3"] as const) {
    const v = await LP.leadMailVorschau({ art, sprache: "de" });
    ok(v.funde.length === 0 && v.html.includes("fiaon.com/g/AbCdEfGh23") && v.html.includes("gmail_signature"), `Vorschau ${art} (Musterlead): Wand ohne Fund, Link, Unterschrift`);
  }
  const v1 = await LP.leadMailVorschau({ anfrageId: A1, art: "willkommen" });
  ok(v1.html.includes(`/g/${code1}`) && v1.funde.length === 0, "Vorschau zu einer echten Anfrage: ihr Link");
  const zaehlen = async () => JSON.stringify(((await sql`
    SELECT (SELECT COUNT(*) FROM fiaon_lead_weg)::int AS weg, (SELECT COUNT(*) FROM fiaon_mail_log)::int AS log,
           (SELECT COUNT(*) FROM fiaon_lead_post)::int AS post, (SELECT COUNT(*) FROM fiaon_betreiber_todos)::int AS todo`) as any[])[0]);
  const vorher = await zaehlen();
  let ausgabe = "";
  try {
    ausgabe = execFileSync(join(WURZEL, "node_modules/.bin/tsx"), [join(WURZEL, "scripts/lead-willkommen-entwuerfe.ts"), String(A3), String(A10), String(A1), "--lokal"], {
      cwd: WURZEL, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 120_000,
      env: { HOME: String(process.env.HOME ?? ""), PATH: String(process.env.PATH ?? ""), TZ: "Europe/Berlin", CRONS: "aus", DATABASE_URL: URL_DB },
    });
  } catch (e: any) { ausgabe = `FEHLER ${String(e?.stdout ?? "")}${String(e?.stderr ?? e?.message ?? e)}`; }
  ok(/Vorschau — nichts angelegt, nichts gesendet/.test(ausgabe), `Entwurf-Skript: Vorschau ohne Gmail (${ausgabe.slice(-160).replace(/\n/g, " ")})`);
  ok(/Anfrage #\d+[\s\S]*Ihre Anfrage bei FIAON Global/.test(ausgabe) && /übersprungen: Privat-Weg/.test(ausgabe) && /übersprungen: schon angeschrieben/.test(ausgabe), "… die Fassung für Lead 3, Privat-Weg und „schon angeschrieben“ übersprungen");
  gleich(await zaehlen(), vorher, "… und die Datenbank ist unverändert (nur lesend)");

  abschnitt("B15 Flut-Schutz (Gutachten Sicherheit, Mangel 2): ein Anschluss, viele Anfragen — und der Tagesdeckel");
  {
    const viaIp = async (n: number, ip: string) => (await G.globalAnfrageAnnehmen({ kontakt: kontakt(n) as any, wunschzeit: null, text: null, ip })).anfrageId;
    await viaIp(60, "203.0.113.77"); await viaIp(61, "203.0.113.77");
    const F3 = await viaIp(62, "203.0.113.77");
    const rf = await LP.willkommenSenden(F3, { jetzt: spaeter(11) });
    ok(rf.ergebnis === "ausgelassen" && rf.grund === "flut", `drei Website-Anfragen vom selben Anschluss in 24 Stunden: kein Willkommen aus js@ (${rf.ergebnis}/${rf.grund})`);
    gleich(anAdresse(mail(62)).length, 0, "… nichts gesendet");
    ok(((await sql`SELECT 1 FROM fiaon_betreiber_todos WHERE schluessel = ${`global-anfrage:${F3}`} AND status <> 'erledigt'`) as any[]).length === 1, "… Daniels Anruf-Auftrag steht trotzdem");
    // Tagesdeckel (hier 1, heute ging schon mindestens ein Willkommen): die Mail wartet bis morgen — kein „ausgelassen“.
    await setze(T.LEAD_POST_SCHLUESSEL.willkommenMaxTag, "1");
    const F4 = await anfrage(63);
    const rd = await LP.willkommenSenden(F4, { jetzt: spaeter(11) });
    ok(rd.ergebnis === "wartet" && /Tagesdeckel/.test(String(rd.grund)), `Tagesdeckel erreicht: die Mail wartet bis morgen (${rd.ergebnis}/${rd.grund})`);
    ok(!["ausgelassen", "gesendet"].includes(String((await weg(F4))?.willkommen_status ?? "")), "… nicht als „ausgelassen“ gemerkt");
    await sql`DELETE FROM fiaon_settings WHERE key = ${T.LEAD_POST_SCHLUESSEL.willkommenMaxTag}`;
    gleich((await LP.willkommenSenden(F4, { jetzt: spaeter(11) })).ergebnis, "gesendet", "Deckel wieder auf der Vorgabe: sie geht");
  }

  abschnitt("B16 E-554: Die Gespräche führt jemand anderes — W und N1 aus js@ mit Gesprächsperson; Nachholen (Trockenlauf, dann einmal)");
  {
    await setze(T.LEAD_POST_SCHLUESSEL.willkommenMaxTag, "500");
    await setze("global_kalender_agent_id", String(BET));
    for (const wt of [1, 2, 3, 4, 5]) await sql`INSERT INTO fiaon_agent_verfuegbarkeit (agent_id, wochentag, von, bis, aktiv) VALUES (${BET}, ${wt}, '07:00', '20:00', TRUE)`;
    const gl = await LP.gespraechsLageLesen();
    ok(!gl.justin && gl.name === "Pruef Betreuung", `„Gespräche führt“ = ein anderes Konto → Gesprächsperson mit Namen (${JSON.stringify(gl)})`);
    gleich((await G.globalAngebotLaden()).person?.id, BET, "der persönliche Link bucht im Kalender der Gesprächsperson (globalAngebotLaden)");
    const G1 = await anfrage(70);
    const rg = await LP.willkommenSenden(G1, { jetzt: spaeter(11) });
    gleich(rg.ergebnis, "gesendet", `W geht trotz anderer Gesprächsperson (${rg.grund ?? ""})`);
    const wg = anAdresse(mail(70));
    ok(wg.length === 1 && wg[0].von === JS && wg[0].vonName === "Justin Schwarzott" && wg[0].betreff === "Ihre Anfrage bei FIAON Global", "aus js@ als Justin (Business-Absender), Betreff wie immer");
    ok(wg[0]?.text.includes("Ihr Erstgespräch führt Pruef Betreuung aus unserem Team") && !/mit mir|sage ich Ihnen/.test(wg[0]?.text ?? ""), "W nennt die Gesprächsperson, kein „Termin mit mir“");
    ok(String(await LP.leadMailHinweis(G1)).startsWith("Willkommens-Mail von dir (js@) mit Terminlink ist raus"), "Dossier-Satz: „ist raus“");
    const FG = await firmaVon(mail(70));
    gleich(Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_firmen_log WHERE firma_id = ${FG} AND ergebnis = 'lead_mail' AND notiz LIKE '%das Erstgespräch führt Pruef Betreuung%'`) as any[])[0]?.n), 1, "Cockpit-Zeile nennt die Gesprächsperson");
    // N1 mit Gesprächsperson (der angekündigte Anruf zählt als verschoben, das Willkommen liegt einen Tag zurück)
    await sql`UPDATE fiaon_mail_log SET created_at = created_at - INTERVAL '26 hours' WHERE LOWER(empfaenger) = ${mail(70)} AND event = 'global_lead_willkommen'`;
    await sql`UPDATE fiaon_lead_weg SET nachfass_verschoben_am = NOW() WHERE anfrage_id = ${G1}`;
    const fg = new Date((await weg(G1)).nachfass_faellig);
    const nachfassVorher = (await LP.leadPostEinstellungen()).nachfassAn;
    await LP.leadPostSchalten("nachfass", true);
    const ng = await LP.nachfassSenden(G1, { jetzt: new Date(fg.getTime() + 30 * 60_000) });
    ok(ng.ergebnis === "gesendet" && ng.stufe === 1, `N1 geht trotz anderer Gesprächsperson (${ng.ergebnis}/${ng.grund ?? ""})`);
    const ng1 = anAdresse(mail(70))[1];
    ok(!!ng1 && ng1.threadId === wg[0].threadId && ng1.text.includes("Pruef Betreuung") && !/mit mir|meine Zeiten/.test(ng1.text), "N1 im selben Faden, mit der Gesprächsperson, ohne „mit mir“");
    gleich((await weg(G1))?.stopp_grund ?? null, null, "kein Stopp „gespraechsperson“ mehr");
    await LP.leadPostSchalten("nachfass", nachfassVorher);

    // ── Nachholen: ein Fall mit dem ALTEN Grund (letzte 24 h), einer mit anderem Grund, einer zu alt ──
    const ALT = "Die Gespräche führt gerade nicht Justin — keine Mail in seiner Stimme (der Anruf-Auftrag steht)";
    const markieren = async (id: number, grund: string) => {
      await LW.leadCodeSichern(id);
      await sql`UPDATE fiaon_lead_weg SET willkommen_status = 'ausgelassen', willkommen_grund = ${grund}, updated_at = NOW() WHERE anfrage_id = ${id}`;
    };
    const H1 = await anfrage(71, { meta: true }); await markieren(H1, ALT);
    const H2 = await anfrage(72); await markieren(H2, "Wegwerf-Adresse");
    const H3 = await anfrage(73); await markieren(H3, ALT);
    await sql`UPDATE fiaon_anfragen SET created_at = NOW() - INTERVAL '30 hours' WHERE id = ${H3}`;
    await sql`UPDATE fiaon_lead_weg SET updated_at = NOW() - INTERVAL '30 hours' WHERE anfrage_id = ${H3}`;
    // Nachbesserung: Eingang vor 30 Stunden, aber updated_at frisch (Klick auf den Link, Firmen-Nachtrag) → NICHT dabei.
    const H5 = await anfrage(75); await markieren(H5, ALT);
    await sql`UPDATE fiaon_anfragen SET created_at = NOW() - INTERVAL '30 hours' WHERE id = ${H5}`;
    // Nachbesserung: ein Nachfass, der mit „gespraechsperson“ gestoppt wurde (G1 nach N1), und einer, der älter ist als das Fenster.
    await sql`UPDATE fiaon_lead_weg SET stopp_am = NOW() - INTERVAL '1 hour', stopp_grund = 'gespraechsperson', nachfass_faellig = NULL WHERE anfrage_id = ${G1}`;
    const t1 = await LP.willkommenNachholenGespraechsperson({ seitStunden: 24, jetzt: spaeter(11) });
    const f1 = t1.faelle.find((f) => f.anfrageId === H1);
    ok(!t1.schreiben && t1.abbruch === null && t1.gespraechsperson === "Pruef Betreuung" && f1?.ergebnis === "wuerde_senden", `Trockenlauf: der Fall mit dem alten Grund würde senden (${JSON.stringify(f1)})`);
    ok(!t1.faelle.some((f) => f.anfrageId === H2 || f.anfrageId === H3), "Trockenlauf: anderer Grund und älter als 24 Stunden nicht dabei");
    ok(!t1.faelle.some((f) => f.anfrageId === H5), "Trockenlauf: Eingang vor 30 Stunden mit frischem updated_at (Klick) nicht dabei — das Fenster zählt ab dem Eingang");
    const fn = t1.faelle.find((f) => f.anfrageId === G1);
    ok(fn?.art === "nachfass" && fn.ergebnis === "wuerde_freigeben" && t1.nachfassGefunden >= 1, `Trockenlauf: der gestoppte Nachfass würde wieder fällig (${JSON.stringify(fn)})`);
    ok((await weg(G1))?.stopp_grund === "gespraechsperson", "… der Trockenlauf löst den Stopp nicht");
    ok(t1.tagesRest > 0, `Trockenlauf nennt den Tagesrest (${t1.tagesRest})`);
    ok((await weg(H1))?.willkommen_status === "ausgelassen" && anAdresse(mail(71)).length === 0, "Trockenlauf ändert nichts, sendet nichts");
    const s1 = await LP.willkommenNachholenGespraechsperson({ seitStunden: 24, schreiben: true, jetzt: spaeter(11) });
    ok(s1.schreiben && s1.faelle.find((f) => f.anfrageId === H1)?.ergebnis === "gesendet", `Schreiben: der Fall bekommt sein Willkommen (${JSON.stringify(s1.faelle.find((f) => f.anfrageId === H1))})`);
    ok(anAdresse(mail(71)).length === 1 && anAdresse(mail(71))[0].text.includes("Pruef Betreuung") && (await weg(H1))?.willkommen_status === "gesendet", "… genau eine Mail, mit Gesprächsperson, gebucht");
    ok((await weg(H2))?.willkommen_status === "ausgelassen" && (await weg(H3))?.willkommen_status === "ausgelassen" && anAdresse(mail(72)).length === 0 && anAdresse(mail(73)).length === 0, "… die anderen bleiben, wie sie sind");
    const wG1 = await weg(G1);
    ok(s1.faelle.find((f) => f.anfrageId === G1)?.ergebnis === "freigegeben" && wG1?.stopp_am === null && wG1?.stopp_grund === null && !!wG1?.nachfass_faellig, `Schreiben: der Stopp „gespraechsperson“ ist gelöst, N2 wieder fällig (${JSON.stringify(s1.faelle.find((f) => f.anfrageId === G1))})`);
    const n2g = await LP.nachfassSenden(G1, { jetzt: new Date(new Date(wG1.nachfass_faellig).getTime() + 60_000) });
    ok(!/^gestoppt/.test(String(n2g.grund ?? "")), `… lead_nachfass prüft ihn wieder mit allen Regeln (${n2g.ergebnis}/${n2g.grund ?? ""})`);
    const s2 = await LP.willkommenNachholenGespraechsperson({ seitStunden: 24, schreiben: true, jetzt: spaeter(11) });
    ok(!s2.faelle.some((f) => f.anfrageId === H1) && anAdresse(mail(71)).length === 1, "zweiter Lauf: kein zweites Willkommen");
    ok(!s2.faelle.some((f) => f.anfrageId === G1), "zweiter Lauf: der Nachfass ist schon frei");

    // ── Nachbesserung: Tagesdeckel im Nachholen — Trockenlauf „würde warten“, Schreiben ruft nicht an, der Fall wartet für lead_post ──
    const H6 = await anfrage(76); await markieren(H6, ALT);
    const heuteN = Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_lead_weg WHERE willkommen_am >= date_trunc('day', NOW() AT TIME ZONE 'Europe/Berlin') AT TIME ZONE 'Europe/Berlin'`) as any[])[0]?.n ?? 0);
    await setze(T.LEAD_POST_SCHLUESSEL.willkommenMaxTag, String(Math.max(1, heuteN)));
    const t6 = await LP.willkommenNachholenGespraechsperson({ seitStunden: 24, jetzt: spaeter(11) });
    ok(t6.tagesRest === 0 && t6.faelle.find((f) => f.anfrageId === H6)?.ergebnis === "wuerde_warten", `Trockenlauf bei vollem Tagesdeckel: „würde warten“ (Rest ${t6.tagesRest}, ${JSON.stringify(t6.faelle.find((f) => f.anfrageId === H6))})`);
    const s6 = await LP.willkommenNachholenGespraechsperson({ seitStunden: 24, schreiben: true, jetzt: spaeter(11) });
    ok(s6.faelle.find((f) => f.anfrageId === H6)?.ergebnis === "wartet" && (await weg(H6))?.willkommen_status === "wartet" && anAdresse(mail(76)).length === 0, "Schreiben bei vollem Tagesdeckel: kein Versuch, der Fall wartet (lead_post sendet ihn später)");
    await setze(T.LEAD_POST_SCHLUESSEL.willkommenMaxTag, "500");
    gleich((await LP.willkommenSenden(H6, { jetzt: spaeter(11) })).ergebnis, "gesendet", "… mit Platz im Deckel nimmt ihn der normale Weg (lead_post) mit");

    // ── Keine brauchbare Person (Name mit Ziffer): wie vor E-554 auslassen — und das Nachholen fasst nichts an ──
    const [bad] = (await sql`INSERT INTO fiaon_agents (name, first_name, email, active, is_test_account, rolle) VALUES ('Pruef 7', '', ${`p7-${LAUF}@example.com`}, TRUE, FALSE, 'agent') RETURNING id`) as any[];
    await setze("global_kalender_agent_id", String(bad.id));
    const gl2 = await LP.gespraechsLageLesen();
    ok(!gl2.justin && gl2.name === null, "ein Name, der nicht in eine Mail taugt → keine Gesprächsperson");
    const H4 = await anfrage(74);
    const r4 = await LP.willkommenSenden(H4, { jetzt: spaeter(11) });
    ok(r4.ergebnis === "wartet" && r4.grund === "gespraechsperson" && (await weg(H4))?.willkommen_status === "wartet" && String((await weg(H4))?.willkommen_grund).includes("ohne brauchbaren Namen"), `ohne brauchbaren Namen: W wartet (nie für immer ausgelassen) (${r4.ergebnis}/${r4.grund})`);
    ok(anAdresse(mail(74)).length === 0, "… und es geht keine Mail");
    ok(/wartet, bis das im Konto berichtigt ist/.test(String(await LP.leadMailHinweis(H4))), "Dossier-Satz: die Mail wartet, bis der Name berichtigt ist");
    const s3 = await LP.willkommenNachholenGespraechsperson({ seitStunden: 24, schreiben: true, jetzt: spaeter(11) });
    ok(!!s3.abbruch && (await weg(H4))?.willkommen_status === "wartet" && anAdresse(mail(74)).length === 0, `Nachholen ohne Person: nichts angefasst (${s3.abbruch})`);
    await setze("global_kalender_agent_id", String(BET));
    const r4b = await LP.willkommenSenden(H4, { jetzt: spaeter(11) });
    ok(r4b.ergebnis === "gesendet" && anAdresse(mail(74)).length === 1 && anAdresse(mail(74))[0].text.includes("Pruef Betreuung"), `… mit Namen wieder da: der normale Weg (lead_post) holt ihn selbst nach (${r4b.ergebnis}/${r4b.grund ?? ""})`);

    // ── Nachbesserung: Konto aus „Gespräche führt“ inaktiv → wie im Kalender die zuständige Person, und die Mail nennt sie ──
    const [ruh] = (await sql`INSERT INTO fiaon_agents (name, first_name, email, active, is_test_account, rolle) VALUES ('Pruef Ruhend', 'Pruef', ${`pr-${LAUF}@example.com`}, FALSE, FALSE, 'agent') RETURNING id`) as any[];
    await setze("global_kalender_agent_id", String(ruh.id));
    const gl3 = await LP.gespraechsLageLesen();
    ok(!gl3.justin && gl3.name === "Pruef Vertrieb", `Konto inaktiv → die zuständige Person wird genannt (wie im Kalender) (${JSON.stringify(gl3)})`);
    const H7 = await anfrage(77);
    gleich((await LP.willkommenSenden(H7, { jetzt: spaeter(11) })).ergebnis, "gesendet", "W mit der Ersatzperson geht");
    const t7 = anAdresse(mail(77))[0]?.text ?? "";
    ok(t7.includes("Ihr Erstgespräch führt Pruef Vertrieb aus unserem Team") && !/Kollegin Pruef Vertrieb|Kollege Pruef Vertrieb/.test(t7), "Anrufer = Gesprächsperson: der Name steht einmal mit „aus unserem Team“, nie zusätzlich als „mein Kollege“");
    // … und ist die Ersatzperson Justins eigenes Konto, kommt seine Fassung „mit mir“ (nie „Ihr Erstgespräch führt Justin … aus unserem Team“).
    await setze("global_zustaendig_agent_id", String(KAL));
    ok((await LP.gespraechsLageLesen()).justin, "Ersatzperson = Justins Konto → „Justin führt“");
    await setze("global_zustaendig_agent_id", String(ZST));

    await sql`DELETE FROM fiaon_settings WHERE key = ANY(${["global_kalender_agent_id", T.LEAD_POST_SCHLUESSEL.willkommenMaxTag]})`;
    ok((await LP.gespraechsLageLesen()).justin, "„Gespräche führt“ zurück auf der Vorgabe (Justin)");
  }

  LP.leadPostGmailSetzen(null); LP.leadPostMeldungSetzen(null); LW.leadWegVersandSetzen(null); D.dossierVersandSetzen(null);
  await sql.end?.({ timeout: 5 });
} else {
  console.log("\n(B übersprungen — keine lokale Prüfdatenbank in DATABASE_URL)");
}

console.log(`\n${fehler ? "✗" : "✓"} ${geprueft - fehler}/${geprueft} Prüfungen grün.`);
process.exit(fehler ? 1 : 0);
