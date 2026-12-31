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
const folge = ["Finanzierungsanfrage über 490.000 US-$ ist angenommen", "Rechnung über 3.298 €", "Wenn Sie so freundlich wären, überweisen Sie bitte zeitnah die Gründungskosten", "Für wann darf ich der Buchhaltung melden", "Während Sie die Zahlung tätigen, leiten wir bereits alles für Sie ein", "US-Telefonnummer", "US-Adresse mit Post-Service", "MUSTER VENTURES LLC in Delaware", "US-Bankkonto", "US-Kreditkarte", "15.000", "stellen den Antrag", "Geld-zurück-Garantie", "Zugang einrichten", "Reisepass", "WhatsApp-Gruppe", "per E-Mail", "gebe ich der Buchhaltung den Tag weiter"];
ok(!/gleich heute|jetzt direkt|sofort überweisen|heute noch\?/.test(ges), "um die Zahlung wird freundlich gebeten, nie gedrängt (Justin, 31.12.2026)");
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
ok(!/DE\d{20}|@gmail|\+49 ?1/.test(lib + lies("shared/fiaon-annahme-anruf.ts") + lies("client/src/pages/agent/anrufliste.tsx")), "keine echten Adressen und Nummern im Code");

// 7. E-688: am Anfang nur zwei Punkte, „Nicht erreicht“ schreibt dem Kunden, die Gruppe erst nach dem Gespräch
const st1 = A.annahmeStand({ rechnung: "3.298 €", bezahlt: false, passDa: false, mailWeg: false }), st2 = A.annahmeStand({ rechnung: "3.298 €", bezahlt: true, passDa: true, mailWeg: false });
ok(st1.length === 2 && st1[0].text.startsWith("Zahlung:") && st1[1].text.startsWith("Reisepass:") && st1.every((x) => x.ton === "warn") && st2.length === 2 && st2.every((x) => x.ton === "gut"), "genau zwei Punkte: erst Zahlung, dann Reisepass", st1);
ok(A.annahmeStand({ rechnung: "1 €", bezahlt: false, passDa: false, mailWeg: true }).length === 3, "nur eine unzustellbare Mail kommt dazu");
ok(!/Adresse, E-Mail und Telefonnummer|andere Unterlagen|was noch fehlt|Schritt \d/.test(JSON.stringify(lf) + A.annahmeGruppenText(e)) && /erst die Zahlung, dann den Reisepass/.test(A.ANNAHME_ACHTUNG), "Leitfaden, Gruppe und Hinweis fragen nach nichts anderem");
const w = (x: string) => A.verpasstWunsch(new Date(x));
ok(w("2026-12-31T12:00:00Z") === "einen guten Rutsch ins neue Jahr" && w("2026-12-31T23:30:00Z") === "ein gutes neues Jahr" && w("2027-01-10T10:00:00Z") === "ein gutes neues Jahr" && w("2027-01-15T10:00:00Z") === "ein schönes Wochenende" && w("2027-02-02T10:00:00Z") === "einen schönen Tag" && w("2027-02-02T17:30:00Z") === "einen schönen Abend", "der Wunsch passt zum Berliner Tag");
const vm = A.verpasstMail(e, "Mia Muster", "einen guten Rutsch ins neue Jahr"), vw = A.verpasstWhatsApp("Herr Mustermann", "Mia Muster", "https://fiaon.com/zahlung/FIAON-ABC123?bereich=business", "einen guten Rutsch ins neue Jahr");
const vt = [vm.betreff, vm.preheader, ...vm.absaetze, ...vm.danach, vm.gruss, vw].join(" ");
ok(/Finanzierungsanfrage ist angenommen/.test(vm.absaetze.join(" ")) && /guten Rutsch ins neue Jahr und freue mich auf Ihre Rückmeldung/.test(vm.danach.join(" ")) && /Mia Muster/.test(vm.gruss) && /Zur Rechnung/.test(vm.knopf), "Mail: Glückwunsch, Rechnung, guter Rutsch, Rückmeldung, Name");
ok(!/genehmigt|bewilligt|Honorar|€|\d{3}|unverbindlich|leider/i.test(vt.replace(/FIAON-ABC123/g, "")) && !/\b(du|dein\w*|dir|dich)\b/.test(vt), "kein Betrag, kein Honorar, nie „genehmigt“, gesiezt");
const { WA_VORLAGEN_GLOBAL } = await import("../shared/fiaon-lead-texte"); const vl = WA_VORLAGEN_GLOBAL.find((x) => x.name === A.VERPASST_VORLAGE)!;
const gefuellt = vl.text.replace("{{1}}", "Herr Mustermann").replace("{{2}}", "Mia Muster").replace("{{3}}", "einen guten Rutsch ins neue Jahr");
const kern = (x: string) => x.replace(/Ihre Rechnung finden Sie hier: \S+\n|Über den Knopf kommen Sie direkt zu Ihrer Rechnung\. /, "").replace(/\s+/g, " ").trim();
ok(kern(gefuellt) === kern(vw) && gefuellt.length < 1024, "Vorlage und freier Text sind wortgleich (Knopf statt Link)", [kern(gefuellt), kern(vw)]);
process.env.DATABASE_URL ??= "postgresql://pruefstand@127.0.0.1:9/nichts"; const { sendePruefung } = await import("../server/lib/fiaon-whatsapp"); ok(sendePruefung(vw).length === 0 && sendePruefung(gefuellt).length === 0, "beide bestehen die Wand vor dem Senden", [...sendePruefung(vw), ...sendePruefung(gefuellt)]);
ok(/Mustermann/.test(mailHtml({ ...b, absaetze: vm.absaetze })) , "die Mail lässt sich bauen");
const vs = lies("server/lib/fiaon-annahme-verpasst.ts"), sei = lies("client/src/pages/agent/anrufliste.tsx");
ok(/annahmeGruppe[\s\S]{0,900}Erst anrufen und das Ergebnis eintragen/.test(lib) && sei.indexOf('ziel="ar-eintragen"') < sei.indexOf('ziel="ar-gruppe"') && /if \(!a\.erreicht\)/.test(sei), "die Gruppe kommt nach dem Ergebnis — Seite und Server");
ok(/kontaktSperreFinden/.test(vs) && /heute\.mail/.test(vs) && /heute\.wa/.test(vs) && /ein\.nachricht === true/.test(al), "Sperre geprüft, höchstens einmal am Tag je Weg, nur auf den Klick");
ok(/window\.open\(v!\.wa!\.link/.test(sei) && sei.indexOf("window.open(v!.wa!.link") < sei.indexOf('/kontakt`, { method: "POST"'), "WhatsApp geht im Klick auf, vor dem Speichern (sonst sperrt der Browser)");
const css = lies("client/src/styles/whatsapp-raum.css"); ok(/:has\(\.fi-telefonknopf\)\) \.wr \{ --wr-knopf-zone: 78px/.test(css), "der Telefonknopf bekommt überall seine Ecke");

console.log(`E-680 Glückwunsch-Anruf: ${gut} grün, ${schlecht} rot`);
process.exit(schlecht ? 1 : 0);
