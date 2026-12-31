/**
 * E-689 — Prüfstand der gestalteten Annahme-Mail an Justin (ohne Datenbank, ohne Netz, nur erfundene Namen).
 * Brevo ist eine Attrappe (fetch abgefangen): Es wird nie etwas gesendet.
 *   env -i HOME="$HOME" PATH="$PATH" TZ=Europe/Berlin CRONS=aus DOTENV_CONFIG_PATH=/dev/null \
 *     DATABASE_URL=postgresql://pruef@127.0.0.1:9/keine node_modules/.bin/tsx scripts/pruef-e689-annahme-mail-justin.ts
 * Der Weg mit Datenbank (Klick „Auftrag annehmen“, alle Vertragsarten): scripts/pruef-e689-annahme-mail-db.ts
 */
import { readFileSync } from "node:fs";
import * as K from "../shared/fiaon-global-angebot-kapital-c";

if (!/@127\.0\.0\.1:9\//.test(process.env.DATABASE_URL ?? "")) { console.error("Nur mit der toten Adresse 127.0.0.1:9 als DATABASE_URL."); process.exit(3); }
process.env.BREVO_API_KEY = "pruef-lokal-kein-schluessel"; process.env.APP_BASE_URL = "https://www.fiaon.com";
const POST: any[] = []; const FREMD: string[] = []; let brevo: "gut" | "fehler" | "wirft" = "gut";
globalThis.fetch = (async (eingabe: any, init?: any) => {
  const u = String(typeof eingabe === "string" ? eingabe : eingabe?.href ?? eingabe?.url ?? eingabe);
  if (!u.startsWith("https://api.brevo.com/v3/smtp/email")) { FREMD.push(u); throw new Error(`Prüfstand: kein Netz (${u})`); }
  if (brevo === "wirft") throw new Error("Verbindung abgebrochen");
  if (brevo === "fehler") return new Response(JSON.stringify({ code: "invalid_parameter", message: "abgelehnt" }), { status: 400, headers: { "Content-Type": "application/json" } });
  POST.push(JSON.parse(String(init?.body ?? "{}")));
  return new Response(JSON.stringify({ messageId: `<e689-${POST.length}@lokal>` }), { status: 201, headers: { "Content-Type": "application/json" } });
}) as typeof fetch;

let gut = 0, schlecht = 0;
const ok = (b: unknown, was: string, dazu?: unknown) => { if (b) gut++; else { schlecht++; console.log("OFFEN:", was, dazu !== undefined ? JSON.stringify(dazu)?.slice(0, 700) : ""); } };
const lesen = (p: string) => readFileSync(p, "utf8");
/** Der sichtbare Text einer HTML-Mail. */
const sicht = (h: string) => h.replace(/<(style|head|title)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#\d+;/g, "").replace(/\s+/g, " ").trim();

async function main() {
  const M = await import("../server/lib/fiaon-annahme-mail-justin");
  const RAHMEN = { minUsd: 50000, maxUsd: 950000, schrittUsd: 10000, gewaehltUsd: 400000, staffel: "E-505" };
  const par = (extra: Record<string, unknown> = {}) => K.kapitalCParameterAus({ ...K.KAPITAL_C_VORGABEN, fastTrackWahl: true, datenVomKunden: true, unterschriftFrei: true, unternehmer: true, pruefVorbehalt: true, rahmenWahl: RAHMEN, bundesstaat: "Wyoming", ...extra });
  // Beträge tragen ein geschütztes Leerzeichen; sicht() und der Betreff zeigen ein normales.
  const eur = (c: number) => K.kapitalCEur(c).replace(/\s+/g, " "); const P = par();
  const JETZT = new Date("2026-12-31T11:04:00Z");
  const LAGE = {
    ...M.ANNAHME_LAGE_LEER, angenommenAm: new Date("2026-12-31T11:03:00Z"), auftragRef: "FIAON-MUSTER-AB12", mailAm: new Date("2026-12-31T11:03:20Z"), rechnung: "FIAON-2026-0001", zweck: "FIAON-MUSTER", clientId: 4711,
    anruf: { name: "Mia Muster", frist: new Date("2026-12-31T13:04:00Z") }, telefon: "+4915112345678", whatsapp: "4915112345678", email: "max@example.com",
    gelesen: ["SO HAT ER GELESEN: zuletzt heute, 11:58 Uhr — iPhone — Musterstadt.", "Seite 4× · Vertrag-PDF 1×"],
  };
  const kap = (p: any, ft: boolean, extra: Record<string, unknown> = {}): any => ({
    ref: "FIAON-IA-MUSTER1", name: "Max Muster", art: "Kapital-Angebot", durch: "Justin", ...M.annahmeKapitalAngaben(p, { llc: "MUSTER VENTURES LLC", fastTrack: ft, vorhaben: "Handel: Ware und Material" }),
    mailInhalt: "Glückwunsch, Vertrag und Rechnung als PDF, dazu der Knopf zum Bezahlen", ...extra,
  });
  const alle: Record<string, { betreff: string; html: string; text: string; knoepfe: { text: string; url: string }[] }> = {};
  const bau = (n: string, m: any, l: any = LAGE) => (alle[n] = M.annahmeMailBauen(m, l, JETZT));

  // 1 — der Klick im Chefbüro: alles auf einen Blick
  const a = bau("chefbuero", kap(P, true)); const as = sicht(a.html); const heute = eur(P.gruendungCents + P.fastTrackCents);
  ok(a.betreff === `Neuer Kunde: Max Muster, ${heute} jetzt fällig`, "Betreff: Name und Betrag", a.betreff);
  ok(as.includes("Herzlichen Glückwunsch, Justin") && as.includes("Neuer Kunde: Max Muster") && as.includes("Jetzt fällig") && as.includes(heute), "Glückwunsch, Name und Betrag stehen oben");
  ok(as.includes("für Gründung, Konto, Karten und Fast-Track") && as.includes(`später ${eur(P.erfolgCents)}, sobald die Gesellschaft eingetragen ist`), "was jetzt, was später, mit dem Auslöser");
  ok(as.includes("Du hast den Auftrag heute um 12:03 Uhr angenommen.") && as.includes("Die E-Mail an den Kunden ist um 12:03 Uhr rausgegangen: Glückwunsch, Vertrag und Rechnung als PDF, dazu der Knopf zum Bezahlen."), "wer angenommen hat und was der Kunde bekommen hat", as.slice(0, 900));
  ok(as.includes("Mia Muster ruft heute bis 14:04 Uhr an") && as.includes("Wird die Frist verpasst, bekommst du eine Nachricht."), "wer bis wann anruft");
  ok(/Wunschkapital 400\.000.US-\$/.test(as) && as.includes("Vorhaben Handel: Ware und Material") && as.includes("Neue Gesellschaft MUSTER VENTURES LLC") && as.includes("Bundesstaat Wyoming") && as.includes("Fast-Track Ja"), "was angenommen wurde", as.slice(900, 1700));
  ok(as.includes("Rechnung FIAON-2026-0001") && as.includes("Vertrag FIAON-IA-MUSTER1") && as.includes("Client-ID 4711"), "Rechnungs-, Vertrags- und Client-Nummer");
  ok(a.html.includes('href="https://www.fiaon.com/chef/s/global-auftraege?reiter=angebote&amp;angebot=FIAON-IA-MUSTER1"') && a.html.includes('href="tel:+4915112345678"') && a.html.includes('href="https://wa.me/4915112345678"'), "Knöpfe: Auftrag im Chefbüro, Anrufen, WhatsApp");
  ok(a.html.includes("/mail/annahme-glueckwunsch.jpg") && a.html.includes("\u00a0€"), "dasselbe Glückwunsch-Bild wie in der Kundenmail; Zahl und € bleiben zusammen");
  ok(as.includes("So wurde gelesen") && as.includes("Zuletzt heute, 11:58 Uhr") && !as.includes("SO HAT ER GELESEN"), "wie gelesen wurde, ohne „er“", as.slice(-500));
  ok(as.includes("Diese E-Mail geht nur an dich. Der Kunde sieht sie nicht.") && !as.includes("Fragen?"), "der Fuß sagt, dass nur Justin sie bekommt");
  ok(a.text.replace(/\u00a0/g, " ").includes(`Jetzt fällig: ${heute}`) && a.text.includes("1. Zahlung:") && a.text.includes("2. Reisepass:") && !/<[a-z]/i.test(a.text), "der Textteil trägt dieselben Angaben, ohne HTML");

  // 2 — nur zwei nächste Schritte, nie mehr (Justin, 31.12.2026)
  const schritte = (h: string) => { const i = h.indexOf("Jetzt fehlen nur zwei Dinge"); return i < 0 ? "" : sicht(h.slice(i, h.indexOf("Das wurde angenommen", i))); };
  ok(/^Jetzt fehlen nur zwei Dinge 1 Zahlung .*Verwendungszweck: FIAON-MUSTER 2 Reisepass Kommt gleich nach der Zahlung\. Das Hochladen geht in „Mein Auftrag“\.$/.test(schritte(a.html)), "genau Zahlung, dann Reisepass", schritte(a.html));
  ok(!/Telefonnummer|EIN\b|ITIN|Kreditantrag|Kontoauszug|Unterlagen|fehlt noch/.test(as), "sonst wird nichts verlangt");
  const passDa = bau("passDa", kap(P, true), { ...LAGE, passDa: true });
  ok(sicht(passDa.html).includes("Reisepass Liegt schon vor.") && !sicht(passDa.html).includes("Jetzt fehlen nur zwei Dinge"), "liegt der Reisepass schon vor, sagt sie das");

  // 3 — ohne Fast-Track, und die vier Zeitpunkte des späteren Honorars (dieselben Regeln wie im Vertrag)
  const ohne = bau("ohneFastTrack", kap(P, false)); const os = sicht(ohne.html);
  ok(ohne.betreff.includes(eur(P.gruendungCents)) && os.includes("Fast-Track Nein") && os.includes("für Gründung, Konto und Karten") && !os.includes("Karten und Fast-Track"), "ohne Fast-Track nur die Gründung", ohne.betreff);
  for (const [n, extra, satz] of [
    ["buergschaft", { erfolgBeiBuergschaft: true }, "sobald die Bürgschaft ausgestellt ist"], ["auszahlung", { erfolgBeiAuszahlung: true }, "sobald die Finanzierung auf dem Konto ist"], ["eintragung", {}, "sobald die Gesellschaft eingetragen ist"],
  ] as [string, Record<string, unknown>, string][]) ok(sicht(bau(n, kap(par(extra), true)).html).includes(`später ${eur(P.erfolgCents)}, ${satz}`), `später: ${satz}`);
  const best = { ...par(), bestand: { erfolgBei: "buergschaft" } } as any; const bs = sicht(bau("bestand", kap(best, false)).html);
  ok(bs.includes("für Übernahme, Konto und Karten") && bs.includes("Bestehende Gesellschaft MUSTER VENTURES LLC") && bs.includes("sobald die Bürgschaft ausgestellt ist") && !bs.includes("Fast-Track"), "bestehende Gesellschaft: Übernahme statt Gründung", bs.slice(0, 1200));

  // 4 — ist die Kundenmail nicht raus, steht das ganz oben und klar
  const w = bau("mailWeg", kap(P, true, { mailFehler: "Adresse abgelehnt" }), { ...LAGE, mailAm: null, anruf: null }); const ws = sicht(w.html);
  ok(ws.includes("Bitte kurz handeln: Die E-Mail an den Kunden ging nicht raus. Drücke im Chefbüro bei den Aufträgen auf „Vertrag + Rechnung senden“. Das schickt alles genau einmal, bitte nicht zusätzlich von Hand. Erst mit dieser E-Mail gilt der Vertrag. Grund laut System: Adresse abgelehnt.") && !ws.includes("rausgegangen"), "nicht raus: was zu tun ist, mit Grund", ws.slice(0, 900));
  ok(w.html.indexOf("Bitte kurz handeln:") < w.html.indexOf("Auftrag im Chefbüro öffnen") && w.html.includes('href="https://www.fiaon.com/chef/s/global-auftraege?reiter=auftraege"') && w.knoepfe.some((x) => x.text === "Zu den Aufträgen im Chefbüro"), "der Hinweis steht über dem Knopf, mit Link in die Auftragsliste");
  const chefListe = lesen("client/src/components/admin/ChefGlobalAuftraege.tsx"), chefAngebote = lesen("client/src/components/admin/ChefGlobalAngebote.tsx");
  ok(/!z\.auftragMailAm && z\.status === "offen" && \([\s\S]{0,260}Vertrag \+ Rechnung senden/.test(chefListe) && /a\.bestaetigungMailFehler && !a\.bestaetigungMailAm\)[\s\S]{0,400}>Nachholen<\/button>/.test(chefAngebote), "die Knöpfe aus dem Hinweis gibt es wirklich auf der Seite");
  const warn = (art: string) => sicht(M.annahmeMailBauen({ ref: "FIAON-IA-MUSTER7", name: "Kim Beispiel", art: art as any, jetzt: art === "Folgevertrag" ? null : { betrag: "990 €", wofuer: "für Teil 1" }, daten: [], mailInhalt: "der Vertrag als PDF", mailFehler: "Postfach voll" }, { ...LAGE, mailAm: null, anruf: null }, JETZT).html);
  ok(warn("Individualangebot").includes("Drücke im Chefbüro beim Angebot auf „Nachholen“.") && warn("Folgevertrag").includes("Bitte schicke den Vertrag von Hand, er liegt als PDF im Chefbüro.") && !warn("Folgevertrag").includes("Drücke"), "je Vertragsart der richtige Handgriff");
  ok(w.text.includes("Bitte kurz handeln:") && sicht(bau("mailWegDb", kap(P, true), { ...LAGE, mailAm: null, mailFehler: "Postfach voll" }).html).includes("Grund laut System: Postfach voll."), "auch im Textteil und aus dem Vermerk am Auftrag");
  ok(sicht(bau("mailUnklar", kap(P, true), { ...LAGE, mailAm: null }).html).includes("Ob die E-Mail an den Kunden schon raus ist, siehst du im Auftrag."), "unbekannter Stand wird nicht behauptet");

  // 5 — wer angenommen hat, wer anruft
  ok(sicht(bau("anderePerson", kap(P, true, { durch: "Mia Muster" })).html).includes("Mia Muster hat den Auftrag heute um 12:03 Uhr angenommen."), "eine andere Person hat angenommen");
  ok(sicht(bau("kunde", kap(P, true, { durch: null })).html).includes("Max Muster hat das Kapital-Angebot heute um 12:03 Uhr angenommen."), "der Kunde hat selbst angenommen");
  ok(sicht(bau("ohnePerson", kap(P, true), { ...LAGE, anruf: { name: null, frist: new Date("2027-01-04T10:00:00Z") } }).html).includes("Für den Anruf ist noch niemand eingetragen Die Aufgabe liegt bei dir. Der Anruf ist am Mo., 04.01. bis 11:00 Uhr dran."), "ohne Person liegt der Anruf bei Justin, Frist am nächsten Werktag");
  const g = M.annahmeGespraech({ stand: "gebucht", termin: { mit: "Mia Muster", tagText: "Montag, 04.01.2027", uhrzeit: "10:00" } });
  ok(g?.titel === "Startgespräch mit Mia Muster" && M.annahmeGespraech({ stand: "folgt", termin: null })?.titel === "Das Startgespräch ist noch nicht gebucht" && M.annahmeGespraech({ stand: "keins", termin: null }) === null && M.annahmeGespraech(null) === null, "Startgespräch: gebucht, noch nicht gebucht, nicht lesbar");

  // 6 — die anderen Vertragsarten
  const LEER = { ...M.ANNAHME_LAGE_LEER, angenommenAm: LAGE.angenommenAm, clientId: 4711, email: "kim@example.com" };
  const ps = sicht(bau("partner", { ref: "FIAON-KO-MUSTER2", name: "Kim Beispiel", art: "Kooperationsvertrag", jetzt: null, spaeter: [{ betrag: "49 € netto je Kontakt", wann: "Rechnung zum Monatsende" }], daten: [{ label: "Bereich", wert: "Vorsorge" }, { label: "Region", wert: null }], ohneMail: "Der Partner bekommt seinen Partnerbereich automatisch per E-Mail. Den Vertrag schicke bitte selbst." }, LEER).html);
  ok(alle.partner.betreff === "Neuer Partner: Kim Beispiel, Kooperationsvertrag angenommen" && ps.includes("Neuer Partner: Kim Beispiel") && ps.includes("heute ist nichts fällig") && !ps.includes("Reisepass") && !ps.includes("Region") && ps.includes("Vertrag im Chefbüro öffnen"), "Partner: eigener Betreff, keine Schritte, leere Zeilen fallen weg", ps.slice(0, 800));
  ok(alle.partner.html.includes("reiter=partner&amp;angebot=FIAON-KO-MUSTER2") && alle.partner.html.includes('href="mailto:kim@example.com"'), "Partner: Sprung in den Reiter Geschäftspartner; ohne Nummer ein E-Mail-Knopf");
  const vs = sicht(bau("begleit", { ref: "FIAON-BV-MUSTER3", name: "Alex Beispiel", art: "Begleitvertrag", jetzt: null, spaeter: [{ betrag: "5 %", wann: "sobald eine Finanzierung eingeräumt ist" }], daten: [], ohneMail: "Hier geht keine automatische E-Mail an den Kunden. Bitte schicke den Vertrag heute selbst." }, LEER).html);
  ok(vs.includes("So geht es weiter 1 Reisepass Bitte beim Kunden anfordern.") && !vs.includes("Zahlung"), "Begleitvertrag: nichts fällig, nur der Reisepass", vs.slice(0, 900));
  const fs = sicht(bau("folge", { ref: "FIAON-FV-MUSTER4", name: "Alex Beispiel", art: "Folgevertrag", jetzt: null, daten: [{ label: "Kosten", wert: "trägt FIAON" }], mailInhalt: "der Vertrag als PDF" }, { ...LEER, mailAm: LAGE.mailAm }).html);
  ok(alle.folge.betreff === "Folgevertrag: Alex Beispiel, unterschrieben" && fs.includes("dafür gibt es keine Rechnung") && fs.includes("hat den Folgevertrag heute um 12:03 Uhr unterschrieben.") && !fs.includes("Reisepass"), "Folgevertrag: unterschrieben, keine Rechnung, keine Schritte", fs.slice(0, 700));
  const ss = sicht(bau("selbstkauf", { ref: "FIAON-MUSTER-CD34", name: "Erika Beispiel (Beispiel GmbH)", art: "Selbstkauf", betreff: "Neuer Kunde (Selbstkauf): Erika Beispiel — Paket, 4.900 €", knopf: { text: "Auftrag im Office öffnen", url: "https://www.fiaon.com/office/x" }, jetzt: { betrag: "4.900 €", wofuer: "für Paket" }, daten: [], mailInhalt: "Vertrag und Rechnung als PDF" }, { ...LEER, mailAm: LAGE.mailAm }).html);
  ok(alle.selbstkauf.betreff.startsWith("Neuer Kunde (Selbstkauf):") && ss.includes("Auftrag im Office öffnen") && !ss.includes("Chefbüro") && ss.includes("Auftrag FIAON-MUSTER-CD34"), "Selbstkauf: eigener Betreff, Knopf ins Office", ss.slice(0, 800));

  // 7 — Kundendaten werden entschärft, auch im Betreff keine Umbrüche
  const boese = bau("boese", { ...kap(P, true), name: "Kim <b>Muster</b>\n& \"Co\"" }, { ...LAGE, anruf: { name: "Mia <i>M</i>", frist: LAGE.anruf.frist }, gelesen: ["SO HAT ER GELESEN: <script>x</script>"] });
  ok(!/<b>Muster|<script>|<i>M/.test(boese.html) && boese.html.includes("Kim &lt;b&gt;Muster&lt;/b&gt; &amp; &quot;Co&quot;") && !/\n/.test(boese.betreff), "Namen und Lesespur stehen maskiert im HTML", boese.betreff);

  // 8 — Ton und Wahrheit in jeder Fassung
  for (const [n, x] of Object.entries(alle)) {
    const t = `${x.betreff} ${sicht(x.html)} ${x.text}`;
    ok(!/undefined|\bnull\b|NaN|\[object/.test(x.html + x.text + x.betreff), `${n}: keine Lücke`);
    ok(!/genehmigt|bewilligt|zugesagt|ausgezahlt am|\bIhr(e|en|em|er)?\b|\bSie\b|\bder Kunde er\b/.test(t.replace("Der Kunde sieht sie nicht", "")), `${n}: geduzt, keine zugesagte Finanzierung`, t.match(/genehmigt|bewilligt|zugesagt|\bIhr\w*|\bSie\b/)?.[0]);
    ok((x.html.match(/annahme-glueckwunsch\.jpg/g) ?? []).length === 1 && x.html.length < 60_000 && x.html.includes('content="light only"'), `${n}: ein Bild, klein genug für Gmail, im Dunkelmodus hell`);
  }

  // 9 — Versand: genau eine Mail, nur an Justin, und nie ein Halt für die Annahme (die Datenbank ist hier tot, die Mail geht trotzdem)
  const A = await import("../server/lib/fiaon-global-angebot-aufrufe");
  const an = kap(P, true);
  const [r1, r2] = await Promise.all([A.annahmeMelden(an), A.annahmeMelden(an)]);
  ok(POST.length === 1 && [r1, r2].some((x) => /gesendet$/.test(x)) && [r1, r2].some((x) => /läuft schon$/.test(x)), "zwei gleichzeitige Aufrufe: eine Mail", [r1, r2, POST.length]);
  const m = POST[0] ?? {};
  ok(JSON.stringify(m.to) === JSON.stringify([{ email: "js@fiaon.com", name: "Justin" }]) && !m.cc && !m.bcc && A.AUFRUF_MELDUNG_AN === "js@fiaon.com", "Empfänger ist nur js@fiaon.com, keine Kopie", [m.to, m.cc]);
  ok(m.sender?.email === "welcome@fiaon.com" && m.sender?.name === "FIAON Global" && m.replyTo?.email === "welcome@fiaon.com" && /annahme-glueckwunsch\.jpg/.test(m.htmlContent) && /1\. Zahlung/.test(m.textContent) && !m.attachment, "Absender, Antwort nur ans Haus, gestaltet, mit Textteil", [m.sender, m.replyTo]);
  brevo = "fehler"; const f1 = await A.annahmeMelden({ ...an, ref: "FIAON-IA-MUSTER5" }); brevo = "wirft"; const f2 = await A.annahmeMelden({ ...an, ref: "FIAON-IA-MUSTER6" }); brevo = "gut";
  ok(/nicht gesendet \(/.test(f1) && /nicht gesendet \(/.test(f2) && POST.length === 1, "ein Fehler bei Brevo wirft nie, er steht nur im Protokollsatz", [f1, f2]);
  ok(FREMD.length === 0, "kein anderer Weg ins Netz", FREMD);

  // 10 — Quelltext: eine Stelle, alle Wege, nichts Doppeltes
  const kapC = lesen("server/lib/fiaon-global-angebot-kapital-c.ts"), ia = lesen("server/lib/fiaon-global-angebot.ts"), au = lesen("server/lib/fiaon-global-angebot-aufrufe.ts"), neu = lesen("server/lib/fiaon-annahme-mail-justin.ts"), sk = lesen("server/lib/fiaon-global-auftrag.ts");
  const wege = { kapC, ia, ab: lesen("server/lib/fiaon-global-angebot-kapital.ts"), firma: lesen("server/lib/fiaon-global-angebot-firma.ts"), begleit: lesen("server/lib/fiaon-global-angebot-begleit.ts"), koop: lesen("server/lib/fiaon-global-angebot-koop.ts"), folge: lesen("server/lib/fiaon-global-angebot-folge.ts") };
  ok(Object.entries(wege).every(([n, s]) => (s.match(/A\.annahmeMelden\(\{/g) ?? []).length === (n === "koop" ? 2 : 1)), "jeder Vertragsweg meldet genau einmal über annahmeMelden");
  ok(!/mailAngenommenBetreff|mailAngenommenSatz/.test(kapC + lesen("shared/fiaon-global-angebot-kapital-c.ts")) && !/hat das \$\{m\.art\}/.test(au), "die alten Textmails gibt es nicht mehr");
  ok(ia.indexOf("await bestaetigungSenden(id)") > 0 && ia.indexOf("await bestaetigungSenden(id)") < ia.indexOf("A.annahmeMelden("), "Individualangebot: erst die Mail an den Kunden, dann die Mail an Justin");
  ok(/if \(!pr\) await melden;/.test(kapC), "der Klick im Chefbüro wartet nicht auf diese Mail");
  ok(/annahmeMailBauen\(/.test(sk) && /art: "Selbstkauf"/.test(sk) && /justin_gemeldet_am IS NULL/.test(sk), "der Selbstkauf nutzt dieselbe Gestaltung, mit seiner eigenen Marke");
  ok(!/@(gmail|gmx|web|outlook|icloud)\./i.test(neu) && !/[A-Z]{2}\d{2} ?\d{4}/.test(neu) && !/js@fiaon\.com/.test(neu), "keine Kundendaten und keine zweite Empfänger-Adresse im Code");
  console.log(`E-689: ${gut} gut, ${schlecht} offen`); process.exit(schlecht ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
