/**
 * E-677 — Prüfstand der Annahme-Mail mit Glückwunsch (ohne Datenbank, ohne Versand, nur erfundene Kunden).
 * DATABASE_URL=postgres://x:x@127.0.0.1:1/x npx tsx scripts/pruef-e677-annahme-mail.ts
 */
import { readFileSync } from "node:fs";
import * as K from "../shared/fiaon-global-angebot-kapital-c";
import { kapitalAnnahmeMail, kapitalZielText } from "../shared/fiaon-kapital-annahme-mail";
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
  const G = kapitalAnnahmeMail(d, { absaetze, llc: "MUSTER VENTURES LLC", fastTrack: K.kapitalCMitFastTrack(p, wahl), reisepassFehlt: passFehlt, eingegangen: "30.12.2026", zweck: "FIAON-MUSTER" });
  const b: any = { ...G, knopf: { text: G.knopf, url: "https://fiaon.com/zahlung/X?bereich=business" }, daten: [G.ziel], persoenlich: true, bereich: "business" };
  return { G, absaetze, html: mailHtml(b), text: mailText(b) };
};
// 1 — mit Widerrufsrecht (freiwillig eingeräumt), mit Fast-Track, Honorar mit der Eintragung
const a = bau(HERR, par(), true);
ok(a.G.absaetze[0] === "Sehr geehrter Herr Mustermann, wir haben Ihren Auftrag vom 30.12.2026 geprüft und nehmen ihn hiermit an. Damit ist Ihr Vertrag mit FIAON Global geschlossen.", "Absatz 1 ist die Annahme (Ziffer 9 Absatz 1)", a.G.absaetze[0]);
ok(a.G.betreff.startsWith("Herzlichen Glückwunsch zu Ihrer Vertragsannahme") && a.G.betreff.includes("FIAON-IA-CMUSTER") && /Vertrag/.test(a.G.betreff) && /400\.000.US-\$/.test(a.G.betreff), "Betreff: Glückwunsch, Ziel, Nummer; die Zustell-Prüfung findet ihn", a.G.betreff);
ok(a.G.titel === "Herzlichen Glückwunsch zu Ihrer Vertragsannahme, Herr Mustermann" && a.G.absaetze[1].includes(`${K.kapitalCUsd(400000)} (rund ${eur(PA.betragCents)})`) && PA.betragCents > 30000000, "Titel und Ziel", [a.G.titel, a.G.absaetze[1]]);
ok(a.G.absaetze[2].includes(eur(PA.gruendungCents + PA.fastTrackCents)) && a.G.absaetze[2].includes("Fast-Track") && a.G.knopf.includes(eur(PA.gruendungCents + PA.fastTrackCents)) && a.G.absaetze[2].includes("sofort fällig"), "Rechnung mit Fast-Track ist der erste Schritt", a.G.absaetze[2]);
ok(a.G.absaetze[3].includes(eur(PA.erfolgCents)) && a.G.absaetze[3].includes("beim Bundesstaat eingetragen"), "Honorar mit der Eintragung", a.G.absaetze[3]);
ok(a.G.anhang?.[0]?.absaetze[0] === a.absaetze[2].replace(/&/g, "&amp;") && a.G.anhang[0].titel === "Ihr Widerrufsrecht" && a.html.includes("Ihr Widerrufsrecht") && a.text.includes("IHR WIDERRUFSRECHT"), "der Satz zum Widerruf steht wortgleich in HTML und Text (§ 312f BGB)");
ok(a.G.absaetze.some((x) => x.includes("Ihren Vertrag mit Ihrem Auftrag und unserer Annahme") && x.includes("Widerrufsbelehrung") && x.includes("Rechnung")), "Anhang genannt: Vertrag, Belehrung, Rechnung");
ok(a.G.punkte.length === 4 && a.G.punkte[0].text.includes("Reisepass") && a.G.punkte[1].text.includes("Vorrang") && a.html.indexOf(a.G.knopf) < a.html.indexOf("2. Ihre US-Gesellschaft"), "vier Schritte unter dem Knopf");
// 2 — unter Unternehmern ohne Widerruf, ohne Fast-Track, Honorar mit der Bürgschaft
const b = bau(OHNE, par({ ohneWiderruf: true, erfolgBeiBuergschaft: true, erfolgZahlungszielTage: 14 }), false);
ok(!/[Ww]iderruf/.test(JSON.stringify(b.G)) && !/[Ww]iderruf/.test(b.text), "ohne Widerrufsrecht: kein Wort dazu in der Mail");
ok(b.G.knopf.includes(eur(PA.gruendungCents)) && !JSON.stringify(b.G).includes("Fast-Track") && b.G.absaetze[3].includes("Bürgschaft für Ihre Finanzierung ausgestellt"), "ohne Fast-Track nur die Gründung, Honorar mit der Bürgschaft", [b.G.knopf, b.G.absaetze[3]]);
ok(b.G.titel.endsWith("Kim Muster &amp; &lt;Co&gt;") && b.G.absaetze[0].startsWith("Guten Tag Kim Muster &amp;") && !b.html.includes("<Co>"), "Name wird im HTML entschärft", b.G.titel);
// 3 — Honorar erst nach Geldeingang; Reisepass schon da; ohne Rahmenwahl
const c = bau(HERR, par({ erfolgBeiAuszahlung: true }), true, false);
ok(c.G.absaetze[3].includes("auf dem Geschäftskonto eingegangen") && !c.G.absaetze[2].includes("Reisepass") && c.G.punkte[0].titel === "1. Heute: Rechnung", "Honorar nach Geldeingang, Reisepass liegt vor", c.G.absaetze.slice(2, 4));
ok(/^373\.440.€$/.test(kapitalZielText({ betragCents: 37344000 } as any)), "ohne Rahmenwahl nur der Euro-Betrag");
// 4 — ehrlich: nie eine zugesagte Finanzierung, kein Tag, keine Angst-Sätze, gesiezt
for (const [n, x] of Object.entries({ a, b, c })) {
  const t = JSON.stringify([x.G.betreff, x.G.preheader, x.G.titel, x.G.absaetze, x.G.punkte, x.G.knopf, x.G.knopfZeile, x.G.ziel]);
  ok(!/Finanzierung (ist|wurde|wird) (genehmigt|bewilligt|zugesagt|angenommen|ausgezahlt)|Glückwunsch zu Ihrer Finanzierung|bewilligt|genehmigt/i.test(t), `${n}: keine zugesagte Finanzierung`);
  ok(!/\b(Bank|Institut) entscheidet|keine Zusage|unverbindlich|bis zu\b/i.test(t) && !/\bin \w+ (Tagen|Wochen)\b/.test(t) && !/\b(du|dein\w*|dir|dich)\b/.test(t), `${n}: kein Bank-Satz, kein Auszahlungstag, gesiezt`, t.match(/\bin \w+ (Tagen|Wochen)\b/)?.[0]);
  ok(!/undefined|null|NaN|\[object/.test(x.html + x.text), `${n}: keine Lücke im fertigen Brief`);
}
// 5 — Quelltext: der echte Versand und die Vorführung nehmen dieselbe Funktion, ohne Prüfvorbehalt bleibt der alte Text
const S = readFileSync("server/lib/fiaon-global-angebot-kapital-c.ts", "utf8"), V = readFileSync("server/lib/fiaon-pruef-vorfuehrung.ts", "utf8");
ok(/const G = pr \? kapitalAnnahmeMail\(d, /.test(S) && S.includes("G ? G.betreff : T.betreff(d.ref)") && /const G = kapitalAnnahmeMail\(d, /.test(V), "Versand und Vorführung über kapitalAnnahmeMail");
console.log(`E-677: ${gut} gut, ${schlecht} offen`); process.exit(schlecht ? 1 : 0);
