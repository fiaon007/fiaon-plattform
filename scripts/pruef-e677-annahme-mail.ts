/**
 * E-677 — Prüfstand der Annahme-Mail mit Glückwunsch (ohne Datenbank, ohne Versand, nur erfundene Kunden).
 * DATABASE_URL=postgres://x:x@127.0.0.1:1/x npx tsx scripts/pruef-e677-annahme-mail.ts
 */
import { readFileSync } from "node:fs";
import * as K from "../shared/fiaon-global-angebot-kapital-c";
import { annahmeAnsprache, annahmeNameUnklar, kapitalAnnahmeMail, kapitalHonorarSatz, kapitalZielText } from "../shared/fiaon-kapital-annahme-mail";
import { mailHtml, mailText } from "../server/mail/geruest";
let gut = 0, schlecht = 0;
const ok = (b: unknown, was: string, dazu?: unknown) => { if (b) gut++; else { schlecht++; console.log("OFFEN:", was, dazu !== undefined ? JSON.stringify(dazu).slice(0, 600) : ""); } };
const RAHMEN = { minUsd: 50000, maxUsd: 950000, schrittUsd: 10000, gewaehltUsd: 400000, staffel: "E-505" };
const par = (extra: Record<string, unknown> = {}) => K.kapitalCParameterAus({ ...K.KAPITAL_C_VORGABEN, fastTrackWahl: true, datenVomKunden: true, unterschriftFrei: true, unternehmer: true, pruefVorbehalt: true, rahmenWahl: RAHMEN, betragCents: 37344000, erfolgCents: 1099000, ...extra } as any) as any;
const eur = (c: number) => K.kapitalCEur(c); const PA = par();
const HERR = { anrede: "Herr", vorname: "Max", nachname: "Mustermann" }, OHNE = { anrede: "", vorname: "Kim", nachname: "Muster & <Co>" };
const bau = (kunde: any, p: any, ft: boolean, passFehlt = true) => {
  const d = { ref: "FIAON-IA-CMUSTER", kunde, parameter: p }; const wahl = { fastTrack: ft };
  const absaetze = K.kapitalCBestaetigungAbsaetze(d, { wahl, angenommen: "31.12.2026", llc: "MUSTER VENTURES LLC", reisepassFehlt: passFehlt, pruefEingegangen: "30.12.2026" });
  const G = kapitalAnnahmeMail(d, { absaetze, llc: "MUSTER VENTURES LLC", fastTrack: K.kapitalCMitFastTrack(p, wahl), reisepassFehlt: passFehlt, eingegangen: "30.12.2026", zweck: "FIAON-MUSTER", anrufer: { name: "Mia <b> Muster", mitAnrede: "Frau Muster" } });
  const b: any = { ...G, knopf: { text: G.knopf, url: "https://fiaon.com/zahlung/X?bereich=business" }, daten: [], persoenlich: true, bereich: "business" };
  return { G, absaetze, html: mailHtml(b), text: mailText(b) };
};
// 1 — mit Widerrufsrecht (freiwillig eingeräumt), mit Fast-Track, Honorar mit der Eintragung
const a = bau(HERR, par(), true);
ok(a.G.absaetze[0].startsWith("Sehr geehrter Herr Mustermann, wir haben Ihren Auftrag vom 30.12.2026 geprüft und nehmen ihn hiermit an. Damit ist Ihre Finanzierungsanfrage über") && a.G.absaetze[0].includes("Ihr Vertrag mit FIAON Global geschlossen") && a.G.absaetze[0].includes("Wir gründen jetzt Ihre MUSTER VENTURES LLC"), "Absatz 1 ist die Annahme (Ziffer 9 Absatz 1), mit Gründung und Finanzierung", a.G.absaetze[0]);
ok(a.G.betreff.startsWith("Herzlichen Glückwunsch: Ihre Finanzierungsanfrage über") && a.G.betreff.includes("FIAON-IA-CMUSTER") && /Vertrag/.test(a.G.betreff) && /400\.000.US-\$/.test(a.G.betreff), "Betreff: Glückwunsch, Anfrage, Nummer; die Zustell-Prüfung findet ihn am Wort Vertrag", a.G.betreff);
ok(a.G.titel === "Herzlichen Glückwunsch,<br />Herr Mustermann" && a.G.feier.karte.label === "Ihre Finanzierungsanfrage ist angenommen" && a.G.feier.karte.wert === K.kapitalCUsd(400000) && a.G.feier.karte.unter.includes("Geld-zurück-Garantie") && a.html.includes("<title>Herzlichen Glückwunsch, Herr Mustermann</title>"), "Titel und Karte: die Anfrage ist angenommen, mit Garantie", [a.G.titel, a.G.feier.karte]);
ok(a.G.absaetze[1].includes(eur(PA.gruendungCents + PA.fastTrackCents)) && a.G.absaetze[1].includes("Fast-Track") && a.G.knopf.includes(eur(PA.gruendungCents + PA.fastTrackCents)) && a.G.absaetze[1].includes("sofort fällig") && a.G.absaetze[1].includes("gleich heute") && a.G.knopfNach === 2, "Rechnung mit Fast-Track ist der erste Schritt: gleich heute", a.G.absaetze[1]);
ok(!/Erfolgshonorar|Honorar/.test(JSON.stringify(a.G) + a.html + a.text) && !(a.html + a.text).includes(eur(PA.erfolgCents)), "Justin 31.12.2026: kein Wort zum Erfolgshonorar in der ersten Mail");
ok(a.G.absaetze[2].includes("Geld-zurück-Garantie") && a.G.absaetze[2].includes("Ziffer 4"), "die Garantie mit Fundstelle im Vertrag", a.G.absaetze[2]);
ok(kapitalHonorarSatz(par()).includes("beim Bundesstaat eingetragen") && kapitalHonorarSatz(par({ erfolgBeiBuergschaft: true })).includes("Bürgschaft") && kapitalHonorarSatz(par({ erfolgBeiAuszahlung: true })).includes("eingegangen"), "der Honorar-Satz für das Telefon kennt alle drei Fälle");
ok(a.G.anhang?.[0]?.absaetze[0] === a.absaetze[2].replace(/&/g, "&amp;") && a.G.anhang[0].titel === "Ihr Widerrufsrecht" && a.html.includes("Ihr Widerrufsrecht") && a.text.includes("IHR WIDERRUFSRECHT"), "der Satz zum Widerruf steht wortgleich in HTML und Text (§ 312f BGB)");
ok(a.G.absaetze.some((x) => x.includes("Ihren Vertrag mit Ihrem Auftrag und unserer Annahme") && x.includes("Widerrufsbelehrung") && x.includes("Rechnung")), "Anhang genannt: Vertrag, Belehrung, Rechnung");
ok(a.G.punkte.map((x) => x.titel).join("|") === "Heute: Rechnung und Reisepass|Ihre US-Telefonnummer|Ihre US-Gesellschaft|Ihr US-Konto und Ihre US-Karten|Ihre Finanzierung" && a.G.punkte[2].text.includes("Vorrang") && a.html.indexOf(a.G.knopf) < a.html.indexOf("Ihre US-Telefonnummer"), "fünf Schritte in Justins Reihenfolge, unter dem Knopf", a.G.punkte.map((x) => x.titel));
ok(a.G.feier.mensch?.titel === "Frau Muster ruft Sie in Kürze an" && a.G.feier.mensch.text.includes("WhatsApp-Gruppe") && a.G.feier.mensch.text.includes("per E-Mail") && a.G.feier.mensch.kuerzel === "MM" && a.text.includes("Frau Muster ruft Sie in Kürze an"), "wer anruft, steht mit Namen in der Mail", a.G.feier.mensch);
// 2 — unter Unternehmern ohne Widerruf, ohne Fast-Track, Honorar mit der Bürgschaft
const b = bau(OHNE, par({ ohneWiderruf: true, erfolgBeiBuergschaft: true, erfolgZahlungszielTage: 14 }), false);
ok(!/[Ww]iderruf/.test(JSON.stringify(b.G)) && !/[Ww]iderruf/.test(b.text), "ohne Widerrufsrecht: kein Wort dazu in der Mail");
ok(b.G.knopf.includes(eur(PA.gruendungCents)) && !JSON.stringify(b.G).includes("Fast-Track"), "ohne Fast-Track nur die Gründung", b.G.knopf);
ok(b.G.titel.endsWith("Kim Muster &amp; &lt;Co&gt;") && b.G.absaetze[0].startsWith("Guten Tag Kim Muster &amp;") && !b.html.includes("<Co>"), "Name wird im HTML entschärft", b.G.titel);
// 3 — Honorar erst nach Geldeingang; Reisepass schon da; ohne Rahmenwahl
const c = bau(HERR, par({ erfolgBeiAuszahlung: true }), true, false);
ok(!c.G.absaetze[1].includes("Reisepass") && c.G.punkte[0].titel === "Heute: Rechnung", "Reisepass liegt schon vor", c.G.absaetze[1]);
ok(annahmeAnsprache({ anrede: "Herr", vorname: "Max Muster", nachname: "Dipl.-Ing" } as any) === "Max Muster" && annahmeNameUnklar({ nachname: "Dipl.-Ing" } as any) && !annahmeNameUnklar(HERR as any), "ein Titel im Feld Nachname wird nie zur Anrede");
ok(/^373\.440.€$/.test(kapitalZielText({ betragCents: 37344000 } as any)), "ohne Rahmenwahl nur der Euro-Betrag");
// 4 — ehrlich: nie eine zugesagte Finanzierung, kein Tag, keine Angst-Sätze, gesiezt
for (const [n, x] of Object.entries({ a, b, c })) {
  const t = JSON.stringify([x.G.betreff, x.G.preheader, x.G.titel, x.G.absaetze, x.G.punkte, x.G.knopf, x.G.knopfZeile, x.G.feier]);
  ok(!/Finanzierung (ist|wurde|wird) (genehmigt|bewilligt|zugesagt|angenommen|ausgezahlt)|Glückwunsch zu Ihrer Finanzierung|bewilligt|genehmigt|Ihr Ziel/i.test(t), `${n}: keine zugesagte Finanzierung`);
  ok(!/\b(Bank|Institut) entscheidet|keine Zusage|unverbindlich|bis zu\b/i.test(t) && !/\bin \w+ (Tagen|Wochen)\b/.test(t) && !/\b(du|dein\w*|dir|dich)\b/.test(t), `${n}: kein Bank-Satz, kein Auszahlungstag, gesiezt`, t.match(/\bin \w+ (Tagen|Wochen)\b/)?.[0]);
  ok(!/undefined|null|NaN|\[object/.test(x.html + x.text), `${n}: keine Lücke im fertigen Brief`);
}
// 5 — Quelltext: der echte Versand und die Vorführung nehmen dieselbe Funktion, ohne Prüfvorbehalt bleibt der alte Text
const S = readFileSync("server/lib/fiaon-global-angebot-kapital-c.ts", "utf8"), V = readFileSync("server/lib/fiaon-pruef-vorfuehrung.ts", "utf8");
ok(/const G = pr \? kapitalAnnahmeMail\(d, /.test(S) && S.includes("G ? G.betreff : T.betreff(d.ref)") && /const G = kapitalAnnahmeMail\(d, /.test(V), "Versand und Vorführung über kapitalAnnahmeMail");
console.log(`E-677: ${gut} gut, ${schlecht} offen`); process.exit(schlecht ? 1 : 0);
