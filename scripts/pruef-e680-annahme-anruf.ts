// E-680: Prüfstand für den Glückwunsch-Anruf nach der Annahme — Frist, Leitfaden, Gruppe, Mail-Rahmen, Quelltext. Ohne Datenbank, nur erfundene Namen.
// Aufruf: env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin node_modules/.bin/tsx scripts/pruef-e680-annahme-anruf.ts
import { existsSync, readFileSync } from "node:fs";
import * as A from "../shared/fiaon-annahme-anruf";
import * as L from "../shared/fiaon-anrufliste";
import { mailHtml, mailText } from "../server/mail/geruest";
let gut = 0, schlecht = 0;
const ok = (b: unknown, was: string, dazu?: unknown) => { if (b) gut++; else { schlecht++; console.log("  ✗", was, dazu !== undefined ? JSON.stringify(dazu).slice(0, 400) : ""); } };
const lies = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// 1. Die Frist: zwei Stunden Rufzeit (Mo–Fr 9–20 Uhr, Berlin), Nacht, Wochenende und Feiertag ruhen
const frist = (ab: string, soll: string, was: string) => { const f = A.annahmeFrist(new Date(ab)); ok(f.getTime() === new Date(soll).getTime(), was, f.toISOString()); };
frist("2026-12-31T10:10:00Z", "2026-12-31T12:10:00Z", "Do 11:10 Uhr → 13:10 Uhr (Silvester zählt)");
frist("2026-12-31T18:30:00Z", "2027-01-04T09:30:00Z", "Do 19:30 Uhr → 30 Minuten heute, der Rest am Mo 04.01. bis 10:30 Uhr");
frist("2026-12-31T21:00:00Z", "2027-01-04T10:00:00Z", "nachts vor Neujahr → Mo 04.01. bis 11 Uhr");
frist("2027-01-02T09:00:00Z", "2027-01-04T10:00:00Z", "am Samstag → Montag bis 11 Uhr");
frist("2027-01-05T05:00:00Z", "2027-01-05T10:00:00Z", "vor 9 Uhr → bis 11 Uhr");
frist("2027-01-06T08:00:00Z", "2027-01-06T10:00:00Z", "ein nur regionaler Feiertag zählt als Arbeitstag");
// Über die Uhrumstellung (28.03.2027): Freitag 19:30 Uhr → 30 Minuten, dann am nächsten Arbeitstag noch 90 Minuten ab 9 Uhr Ortszeit
const um = A.annahmeFrist(new Date("2027-04-02T17:30:00Z")); ok(["2027-04-05T08:30:00.000Z", "2027-04-06T08:30:00.000Z"].includes(um.toISOString()), "Sommerzeit: 10:30 Uhr Ortszeit am nächsten Arbeitstag", um.toISOString());
ok(A.annahmeFristText(new Date("2026-12-31T12:10:00Z"), new Date("2026-12-31T10:00:00Z")) === "heute bis 13:10 Uhr" && A.annahmeFristText(new Date("2027-01-04T10:00:00Z"), new Date("2026-12-31T10:00:00Z")) === "Mo., 04.01. bis 11:00 Uhr", "Frist in Worten");
ok(!A.annahmeRufzeit(new Date("2027-01-01T11:00:00Z")) && !A.annahmeRufzeit(new Date("2027-01-02T11:00:00Z")) && A.annahmeRufzeit(new Date("2026-12-31T11:00:00Z")), "Neujahr und Samstag sind frei, Silvester nicht");

// 2. Der Leitfaden: Justins Reihenfolge, ehrlich, gesiezt
const e: A.AnnahmeEin = { kunde: "Herr Mustermann", clientId: 12345, angebotRef: "FIAON-IA-CMUSTER", llc: "MUSTER VENTURES LLC", staat: "Delaware", rechnung: "3.298 €", ziel: "490.000 US-$",
  honorarSatz: "Das Erfolgshonorar von 1 € berechnen wir später.", bestand: false, fastTrack: true, anrufer: "Mia Muster", team: [{ name: "Mia Muster", aufgabe: "Ihr Start" }, { name: "Kim Muster", aufgabe: "Ihre Karten" }], portal: "https://fiaon.com/business/login" };
const lf = A.annahmeLeitfaden(e); const ges = lf.flatMap((x) => x.sagen).join(" ");
const folge = ["Finanzierungsanfrage über 490.000 US-$ ist angenommen", "Rechnung über 3.298 €", "gleich heute", "US-Telefonnummer", "MUSTER VENTURES LLC in Delaware, mit US-Adresse, Post-Service", "Assistenz", "US-Bankkonto", "US-Kreditkarte", "15.000", "stellen den Antrag", "Geld-zurück-Garantie", "Reisepass", "WhatsApp-Gruppe", "per E-Mail", "Überweisung heute noch"];
ok(folge.every((w, i) => ges.indexOf(w) >= 0 && (i === 0 || ges.indexOf(w, 0) >= 0)) && ges.indexOf("US-Telefonnummer") < ges.indexOf("US-Bankkonto") && ges.indexOf("US-Bankkonto") < ges.indexOf("stellen den Antrag"), "alles drin, in Justins Reihenfolge", folge.filter((w) => !ges.includes(w)));
ok(/Rahmen legt der Kartenanbieter fest/.test(ges), "das Kartenlimit nie ohne den Satz zum Anbieter");
const alles = [ges, ...A.annahmeFragen(e).map((f) => f.antwort), A.annahmeGruppenText(e)].join(" ");
ok(!/genehmigt|bewilligt|garantiert|Bank entscheidet|unverbindlich|\bin \w+ (Tagen|Wochen)\b/i.test(alles) && !/\b(du|dein\w*|dir|dich)\b/.test(alles), "nie „genehmigt“, kein Tag für die Auszahlung, gesiezt", alles.match(/genehmigt|bewilligt|garantiert|\bdu\b/i)?.[0]);
ok(/genehmigt/.test(A.ANNAHME_ACHTUNG) && /angenommen/.test(A.ANNAHME_ACHTUNG), "der Hinweis nennt den richtigen Satz");
ok(!/gründen wir|gegründet/.test(A.annahmeLeitfaden({ ...e, bestand: true }).flatMap((x) => x.sagen).join(" ")), "Übernahme einer bestehenden Firma: kein Wort von Gründung");

// 3. Die Gruppe
const n = A.annahmeGruppenName(e);
ok(n === "FIAON Global · Mustermann · Client 12345 · IA-CMUSTER", "Name mit Client-ID und Vertragsnummer", n);
ok(A.annahmeGruppenName({ ...e, kunde: "Frau " + "X".repeat(200) }).length <= 100 && A.annahmeGruppenName({ ...e, kunde: "Frau " + "X".repeat(200) }).endsWith("IA-CMUSTER"), "langer Name: gekürzt, die Nummer bleibt");
ok(!/Client/.test(A.annahmeGruppenName({ ...e, clientId: null })), "ohne Client-ID keine Lücke");
ok(/Mia Muster: Ihr Start/.test(A.annahmeGruppenText(e)) && /nicht hier in der Gruppe/.test(A.annahmeGruppenText(e)) && !/\p{Extended_Pictographic}/u.test(A.annahmeGruppenText(e)), "erste Nachricht: Team, Unterlagen nur ins Portal, keine Emojis");

// 4. Anrufliste: neue Sorte, die alten unverändert
ok(JSON.stringify(L.anruflisteSchluesselLesen(L.anruflisteSchluessel("annahme", "FIAON-ABCD1234-1A2B"))) === JSON.stringify({ sorte: "annahme", ref: "FIAON-ABCD1234-1A2B", angebotId: null }), "Schlüssel hin und zurück");
ok(L.anrufWahlen("annahme", "").map((w) => w.key).join() === "zusage,nicht_erreicht,rueckruf,frage" && L.anrufWahlen("annahme", "").filter((w) => /^Erreicht/.test(w.text)).map((w) => w.key).join() === "zusage,frage", "vier Ergebnisse, „Erreicht“ bei zweien");
ok(`Anruf: ${L.anrufSatz("annahme", "zusage", "2026-12-31", null, "")}`.startsWith(A.ANNAHME_ERREICHT_VORNE), "der gespeicherte Satz trägt die Marke");
const auf = A.annahmeAufgabe(e, "heute bis 13:10 Uhr"); const t = L.anrufTextBauen({ wissen: auf.wissen, sagen: auf.sagen, achtung: A.ANNAHME_ACHTUNG });
ok(auf.titel === "Glückwunsch-Anruf: Herr Mustermann, heute bis 13:10 Uhr" && L.anrufTextLesen(t).wissen.length === auf.wissen.length, "Aufgabe mit Name und Frist");

// 5. Der Mail-Rahmen: ohne `feier` bleibt jede Mail, wie sie war
const b: any = { betreff: "B", preheader: "P", titel: "T", absaetze: ["eins", "zwei"], knopf: { text: "K", url: "https://fiaon.com" }, knopfNach: 1, punkte: [{ titel: "1. A", text: "a" }], bereich: "business" };
ok(!/annahme-glueckwunsch|linear-gradient\(135deg,#3b82f6/.test(mailHtml(b)) && mailHtml(b).includes("font:700 25px/1.3") && mailText(b).includes("1. A a"), "ohne feier: alter Rahmen");
const f = mailHtml({ ...b, titel: "T<br />U", feier: { bild: "https://fiaon.com/mail/annahme-glueckwunsch.jpg", bildAlt: "x", auge: "y", karte: { label: "L", wert: "W", unter: "V" }, schritteTitel: "S" } });
ok(f.includes("<title>T U</title>") && (f.match(/background-color:[^;]+ !important/g) ?? []).length >= 2, "mit feier: Titel ohne Umbruch im Tab, Flächen auch im Dunkelmodus");
ok(existsSync(new URL("../client/public/mail/annahme-glueckwunsch.jpg", import.meta.url)), "das Bild der Mail liegt im Repo");

// 6. Quelltext: Wege und Wände
const lib = lies("server/lib/fiaon-annahme-anruf.ts"), kc = lies("server/lib/fiaon-global-angebot-kapital-c.ts"), al = lies("server/lib/fiaon-anrufliste.ts"), st = lies("server/lib/fiaon-global-start.ts"), rt = lies("server/routes/fiaon-global-start.ts"), be = lies("server/routes/fiaon-global-bereich.ts");
ok(/annahmeAnrufAnlegen\(ref1\)/.test(kc) && /if \(!best\?\.ok\) void import\("\.\/fiaon-global-pruef-vorgespraech"\)/.test(kc), "Auftrag nach der Mail; die alte Aufgabe nur noch, wenn die Mail hängt");
ok(/tageslauf\("annahme-anruf"/.test(be) && /requireAgent, anruflisteTuer\("gruppe"\)/.test(rt), "Wächter und Weg für die Gruppe sind angeschlossen");
ok((st.match(/await anruflisteOben\(/g) ?? []).length === 3, "die Anrufliste steht in allen drei Startansichten");
ok(/t\.sorte !== "annahme"\) return nein\(404/.test(al), "die Gruppe lässt sich nur an der eigenen Glückwunsch-Zeile melden");
ok(!/DE\d{20}|@gmail|\+49 ?1|Stripling|Lombardi|Zeller/.test(lib + lies("shared/fiaon-annahme-anruf.ts") + lies("client/src/pages/agent/anrufliste.tsx")), "keine echten Namen und Nummern im Code");

console.log(`E-680 Glückwunsch-Anruf: ${gut} grün, ${schlecht} rot`);
process.exit(schlecht ? 1 : 0);
