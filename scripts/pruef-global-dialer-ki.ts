// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-611 (21.12.2026) — was von der KI durchkommt und was nicht (server/lib/fiaon-global-dialer-ki.ts)
//
// Rein: keine Datenbank, kein Netz, keine KI. Die Antworten der KI sind hier von Hand geschrieben, auch die bösen: erfundene Belege, erfundene
// Beträge, ein Rückruf von gestern, verbotene Sätze in der Mail. Geprüft wird der CODE dahinter — wie gut die KI selbst liest, messen die
// erfundenen Gespräche mit einem echten Schlüssel, nicht dieser Prüfstand.
//   bash …/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-global-dialer-ki.ts
// Repo öffentlich: nur erfundene Menschen, Firmen und Beträge.
// ═══════════════════════════════════════════════════════════════════════════
if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
const { DIALER_KI_SCHEMA, belegGilt, dialerKiAuswerten, dialerKiPruefen, fremdeBetraege, kalenderFuerKi, kiNachrichten, leadTextFunde, mailTeile } = await import("../server/lib/fiaon-global-dialer-ki");

let gruen = 0, rot = 0;
const ok = (b: unknown, t: string, hinweis: unknown = ""): void => {
  if (b) { gruen++; console.log(`  ok    ${t}`); }
  else { rot++; console.log(`  ROT   ${t}${hinweis !== "" ? `  → ${typeof hinweis === "string" ? hinweis : JSON.stringify(hinweis)}` : ""}`); }
};

const T = "Muster. Guten Tag Frau Muster, Justin Schwarzott. Können Sie mich am Freitag um zwei noch mal anrufen? Schicken Sie mir den Ablauf bitte per Mail. "
  + "Das Honorar von 3.300 Euro ist mir zu hoch. Unsere Seite ist musterbau minus nord punkt de. Rufen Sie hier nie wieder an.";
const beginn = new Date("2027-01-12T10:15:00+01:00"), jetzt = new Date("2027-01-12T10:25:00+01:00");
const basis = {
  gespraechspartner: "lead", ergebnis: "erreicht_interesse", sicher: true, beleg: "Können Sie mich am Freitag um zwei noch mal anrufen", notiz: "Will einen Rückruf.",
  temperatur: "warm", rueckruf: null, aufgaben: [], mail: null, whatsapp: null, website: null, keinKontakt: null,
};
const p = (x: Record<string, unknown>, j = jetzt) => dialerKiPruefen({ ...basis, ...x }, { transkript: T, beginn, jetzt: j });

console.log("\n── Ergebnis und Beleg");
ok(p({}).ki.sicher && p({}).ki.ergebnis === "erreicht_interesse", "Grundfall");
ok(!p({ beleg: "Ich bin sehr interessiert" }).ki.sicher, "erfundener Beleg → nicht sicher");
ok(p({ beleg: "können sie mich … noch mal anrufen?" }).ki.sicher, "Beleg mit Auslassung und anderer Schreibweise gilt");
ok(!p({ beleg: "ja" }).ki.sicher, "ein einzelnes Wort belegt nichts");
ok(!p({ beleg: "Können … Freitag … anrufen" }).ki.sicher, "ein aus einzelnen Wörtern zusammengesetztes Zitat gilt nicht");
ok(!belegGilt("noch mal anrufen … Können Sie mich", T) && !belegGilt("Guten Tag Frau … Rufen Sie hier nie wieder", T) && belegGilt("Können Sie mich … noch mal anrufen", T), "Stücke nur in der richtigen Reihenfolge und nah beieinander");
ok(p({ gespraechspartner: "mailbox" }).ki.ergebnis === "mailbox" && !p({ gespraechspartner: "mailbox" }).ki.sicher, "Mailbox schlägt Interesse");
ok(p({ gespraechspartner: "jemand_anderes" }).ki.ergebnis === "nicht_erreicht", "das Vorzimmer ist nicht der Lead");
ok(!p({ gespraechspartner: "unklar" }).ki.sicher, "unklares Gegenüber → nicht sicher");
for (const [wer, was, soll] of [["falsche_nummer", "nicht_erreicht", "nummer_falsch"], ["falsche_nummer", "erreicht_interesse", "nummer_falsch"], ["niemand", "erreicht_interesse", null], ["lead", "mailbox", "mailbox"], ["lead", "nicht_erreicht", "nicht_erreicht"]] as const) {
  const k = p({ gespraechspartner: wer, ergebnis: was }).ki;
  ok(!k.sicher && k.ergebnis === soll, `Widerspruch ${wer} + ${was}: nie „sicher“`, k);
}
ok(p({ gespraechspartner: "falsche_nummer", ergebnis: "nummer_falsch" }).ki.sicher && p({ gespraechspartner: "jemand_anderes", ergebnis: "nicht_erreicht" }).ki.sicher, "was zusammenpasst, bleibt sicher");
ok(p({ ergebnis: "irgendwas" }).ki.ergebnis === null && !p({ ergebnis: "irgendwas" }).ki.sicher, "unbekanntes Ergebnis fällt weg");
ok(dialerKiPruefen(null, { transkript: T, beginn, jetzt }).ki.ergebnis === null, "leere Antwort bricht nichts");

console.log("\n── Rückruf");
const rb = "am Freitag um zwei noch mal anrufen";
const rueckruf = (tag: string, zeit: string | null, beleg = rb, j = jetzt) => p({ rueckruf: { tag, zeit, beleg } }, j).ki.rueckruf;
ok(JSON.stringify(rueckruf("2027-01-15", "14:00")) === JSON.stringify({ tag: "2027-01-15", zeit: "14:00", beleg: rb }), "Freitag 14:00 mit Beleg");
ok(rueckruf("2027-01-15", "14:10")?.zeit === "14:00" && rueckruf("2027-01-15", "15:15")?.zeit === "15:00" && rueckruf("2027-01-15", "14:45")?.zeit === "14:30", "auf die halbe Stunde ABgerundet — nie nach der vereinbarten Zeit");
ok(/Genannt war 15:15 Uhr\.$/.test(p({ rueckruf: { tag: "2027-01-15", zeit: "15:15", beleg: rb } }).ki.notiz) && !/Genannt war/.test(p({ rueckruf: { tag: "2027-01-15", zeit: "15:00", beleg: rb } }).ki.notiz), "die genannte Zeit steht in der Notiz");
ok(rueckruf("2027-01-11", "14:00") === null, "nicht in der Vergangenheit");
ok(rueckruf("2027-08-01", "14:00") === null, "nicht weiter als 120 Tage");
ok(rueckruf("2027-01-15", "22:00")?.tag === "2027-01-15" && rueckruf("2027-01-15", "22:00")?.zeit === null, "22 Uhr: der Tag bleibt, die Uhrzeit fällt weg");
ok(rueckruf("2027-01-15", "14:00", "Rufen Sie mich Montag an") === null, "ohne Beleg kein Rückruf");
ok(rueckruf("2027-01-15", "14:00", rb, new Date("2027-01-20T10:00:00+01:00")) === null, "liest die KI erst Tage später, entfällt der alte Tag");

console.log("\n── Was wegfällt, erfährt Justin");
const offen = (x: Record<string, unknown>, j = jetzt) => p(x, j).ki;
const rr = (tag: string, zeit: string | null, beleg = rb, j = jetzt) => offen({ rueckruf: { tag, zeit, beleg } }, j);
ok(rr("2027-01-15", "14:00").sicher && rr("2027-01-15", "14:00").offen.length === 0, "alles in Ordnung: nichts offen, sicher bleibt sicher");
for (const [was, k, satz] of [
  ["Beleg passt nicht", rr("2027-01-15", "14:00", "Rufen Sie mich Montag an"), /^Er wollte wohl einen Rückruf am Fr 15\.01\. um 14:00\./],
  ["Tag verpasst (KI-Pause)", rr("2027-01-15", "14:00", rb, new Date("2027-01-20T10:00:00+01:00")), /^Zusage verpasst: Er wollte am Fr 15\.01\. um 14:00 einen Rückruf\. Ruf ihn bitte heute an\.$/],
  ["heute schon vorbei", rr("2027-01-12", "09:00"), /^Er wollte heute um 09:00 einen Rückruf\. Die Zeit ist schon vorbei/],
  ["zu weit weg", rr("2027-08-02", "14:00"), /^Er wollte am Mo 02\.08\. um 14:00 einen Rückruf\. Das ist für einen Eintrag zu weit weg/],
  ["Tag unlesbar", rr("irgendwann", null), /^Er wollte einen Rückruf: „am Freitag um zwei noch mal anrufen“/],
  ["nach 20 Uhr", rr("2027-01-15", "22:00"), /fiel 22:00/],
  ["Sonntag", rr("2027-01-17", "10:00"), /fällt auf einen Sonntag/],
  ["Feiertag", rr("2027-03-26", "10:00"), /fällt auf einen Feiertag/],
  ["Mail ohne Beleg", offen({ mail: { betreff: "Ablauf", text: "x".repeat(60), warum: "", beleg: "Senden Sie mir ein Angebot" } }), /^Er wollte wohl eine Mail\./],
  ["Mail an der Wortwand", offen({ mail: { betreff: "Ablauf", text: "Guten Tag,\n\ndas ist natürlich völlig unverbindlich für Sie.\n\nViele Grüße", warum: "", beleg: "Schicken Sie mir den Ablauf bitte per Mail" } }), /^Er wollte eine Mail\. Der Entwurf der KI ging nicht durch die Wortregeln/],
  ["kein Kontakt, Zitat gestückelt", offen({ keinKontakt: { beleg: "Schicken Sie mir … nie wieder an" } }), /^Vielleicht möchte er nicht mehr kontaktiert werden/],
] as const) ok(!k.sicher && k.offen.length === 1 && satz.test(k.offen[0]), `${was}: ein Satz an Justin, nichts wird allein gebucht`, k.offen);
ok(!offen({ keinKontakt: { beleg: "Schicken Sie mir … nie wieder an" } }).keinKontakt, "die Kontakt-Sperre nur mit einem ganzen Satz");

console.log("\n── Mail");
const BELEG_MAIL = "Schicken Sie mir den Ablauf bitte per Mail";
const GUT = "Guten Tag Frau Muster,\n\nSie wollten den Ablauf noch einmal in Ruhe lesen. Zuerst gründen wir die Gesellschaft, danach kümmern wir uns um das Geschäftskonto und die "
  + "Firmenkarten.\n\nWenn Sie Fragen haben, antworten Sie mir einfach auf diese Mail.\n\nViele Grüße";
const mail = (text: string, beleg = BELEG_MAIL) => p({ mail: { betreff: "Ablauf Ihrer US-Gesellschaft", text, warum: "Will den Ablauf lesen", beleg } });
ok(mail(GUT).ki.mail, "eine gute Mail geht durch", mail(GUT).verworfen);
ok(mail(GUT.replace("lesen.", "lesen. Das Honorar von 3.300 Euro bleibt so.")).ki.mail, "ein Betrag aus dem Gespräch ist erlaubt");
for (const [was, zusatz] of [
  ["erfundener Betrag", "Sie bekommen 250.000 Euro Rahmen."], ["Betrag mit EUR davor", "Das Honorar liegt bei EUR 4.900."], ["Betrag mit EUR dahinter", "Das Honorar liegt bei 4.900 EUR."], ["Betrag ohne Währung", "Das Honorar liegt bei 4.900 und umfasst die Gründung."],
  ["Betrag in Worten", "Das Honorar liegt bei viertausend neunhundert Euro."], ["Betrag mit Tausend", "Der Rahmen liegt bei 250 Tausend Dollar."], ["Betrag in Millionen", "Der Rahmen liegt bei 1,5 Millionen Dollar."],
  ["Unterlagen, die ich brauche", "Damit wir starten, brauche ich von Ihnen Reisepass, Kontoauszüge und die letzte BWA."], ["Unterlagen, folgende", "Ich benötige noch folgende Unterlagen: Reisepass und BWA."], ["Unterlagen, könnten Sie", "Könnten Sie mir die Kontoauszüge und die BWA zusenden?"],
  ["Bank prüft", "Die Bank prüft Ihren Antrag und muss noch zustimmen."], ["hängt von der Bank ab", "Ob es klappt, hängt am Ende von der Bank ab."], ["vorbehaltlich", "Alles gilt vorbehaltlich der Zustimmung der Bank."], ["„bis zu“", "Der Rahmen geht bis zu einer hohen Summe."], ["Garantie", "Das garantieren wir Ihnen gern."],
  ["Beratung", "Unsere Beratung hilft Ihnen."], ["Bank entscheidet", "Über das Konto entscheidet die Bank."], ["unverbindlich", "Das ist natürlich unverbindlich."],
  ["Videocall", "Lassen Sie uns einen Videocall machen."], ["Anhang", "Den Ablauf finden Sie im Anhang."], ["Unterlagen-Liste", "Bitte senden Sie mir Ihre Unterlagen und den Ausweis."],
  ["Platzhalter", "Ihr Termin ist am [Datum]."], ["Du-Form", "Ich melde mich bei dir."], ["Floskel", "Zögern Sie nicht, mich anzurufen."], ["Prozent", "Der Satz liegt bei 7,5 % pro Jahr."],
] as const) ok(!mail(GUT.replace("Firmenkarten.", `Firmenkarten. ${zusatz}`)).ki.mail, `gesperrt: ${was}`);
ok(mail(GUT, "Bitte senden Sie mir ein Angebot").ki.mail === null, "ohne Beleg keine Mail");
const EN = "Thank you for the call today. I will put the outline together and send it to you by Friday.";
const en = (satz: string) => leadTextFunde(`Hello Mr Sample,\n\n${EN} ${satz}\n\nBest regards`, T);
ok(en("").length === 0, "eine gute englische Mail geht durch", en(""));
for (const [was, satz] of [["the bank will decide", "The bank will decide on your credit line."], ["final decision", "The bank makes the final decision about the account."], ["subject to approval", "Everything is subject to approval by the bank."], ["non-binding", "This is of course non-binding for you."],
  ["without obligation", "The call was without obligation."], ["send me your passport", "Please send me your passport and your bank statements."], ["USD 250,000", "The credit line is USD 250,000."], ["two hundred thousand dollars", "The credit line is two hundred thousand dollars."]] as const) ok(en(satz).length > 0, `englisch gesperrt: ${was}`);
ok(leadTextFunde(GUT.replace("Firmenkarten.", "Firmenkarten. Ich stelle Ihnen die Unterlagen zum Ablauf zusammen."), T).length === 0, "„Ich stelle Ihnen die Unterlagen zusammen“ ist keine Liste");
const G = "Wir sprachen über 50.000, 100.000 Euro, einen Rahmen von 250 bis 500 tausend Dollar und zweieinhalb Millionen Umsatz.";
ok(["100.000 Euro", "50.000 €", "EUR 50,000", "250.000 Dollar", "fünfhunderttausend Dollar", "2,5 Mio. Dollar", "am 23.12.2026 um 14:30 Uhr", "im Jahr 2027", "+49 170 1112233"].every((x) => fremdeBetraege(x, G).length === 0), "was im Gespräch fiel, gilt in jeder Schreibweise; Datum, Uhrzeit und Nummer sind keine Beträge",
  ["100.000 Euro", "50.000 €", "EUR 50,000", "250.000 Dollar", "fünfhunderttausend Dollar", "2,5 Mio. Dollar", "am 23.12.2026 um 14:30 Uhr", "im Jahr 2027", "+49 170 1112233"].flatMap((x) => fremdeBetraege(x, G)));
const teile = (t: string, e = false) => { const m = mailTeile(t, e); return [m.anrede, ...m.absaetze, m.gruss].join("|"); };
for (const [t, e, soll] of [["Good afternoon Mr Sample,\n\nThank you.\n\nBest regards", true, "Good afternoon Mr Sample,|Thank you.|Best regards"], ["Schönen guten Tag Herr Muster,\n\ndanke.\n\nViele Grüße", false, "Schönen guten Tag Herr Muster,|danke.|Viele Grüße"],
  ["Guten Tag Herr Muster,\n\ndanke für alles.\nViele Grüße", false, "Guten Tag Herr Muster,|danke für alles.|Viele Grüße"], ["Guten Tag Herr Muster, danke für das Gespräch.\n\nMit freundlichen Grüßen\nJustin", false, "Guten Tag Herr Muster,|danke für das Gespräch.|Mit freundlichen Grüßen"],
  ["danke für das Gespräch eben, ich melde mich.", false, "Guten Tag,|danke für das Gespräch eben, ich melde mich.|Viele Grüße"]] as const) ok(teile(t, e) === soll, `genau eine Anrede, ein Gruß: ${t.slice(0, 28).replace(/\n/g, " ")}`, teile(t, e));

console.log("\n── Aufgaben, Website, kein Kontakt mehr, nach einem Nein");
ok(p({ aufgaben: [1, 2, 3, 4].map((i) => ({ titel: `Aufgabe ${i}`, faellig: null, beleg: rb })) }).ki.aufgaben.length === 3, "höchstens drei Aufgaben");
ok(p({ aufgaben: [{ titel: "Alte LLC prüfen", faellig: "2027-01-10", beleg: rb }] }).ki.aufgaben[0].faellig === null, "eine Fälligkeit in der Vergangenheit entfällt");
const web = (adresse: string) => p({ website: { adresse, beleg: "musterbau minus nord punkt de" } }).ki.website;
ok(web("https://musterbau-nord.de/kontakt") === "https://musterbau-nord.de" && web("linkedin.com/in/muster") === null, "Website nur als saubere eigene Adresse", [web("https://musterbau-nord.de/kontakt"), web("linkedin.com/in/muster")]);
ok(p({ keinKontakt: { beleg: "Rufen Sie hier nie wieder an" } }).ki.keinKontakt && !p({ keinKontakt: { beleg: "Löschen Sie alles" } }).ki.keinKontakt, "„kein Kontakt mehr“ nur mit Beleg");
const nein = p({ ergebnis: "erreicht_kein_interesse", rueckruf: { tag: "2027-01-15", zeit: "14:00", beleg: rb }, mail: { betreff: "Ablauf", text: GUT, warum: "x", beleg: BELEG_MAIL }, aufgaben: [{ titel: "Etwas tun", faellig: null, beleg: rb }] }).ki;
ok(!nein.rueckruf && !nein.mail && !nein.aufgaben.length && nein.temperatur === null, "nach einem Nein keine Folgen");

console.log("\n── Auftrag, Schema und die eine Überarbeitung");
const kal = kalenderFuerKi("2026-12-22").split("\n");
ok(kal[0].startsWith("2026-12-22 Dienstag") && kal[3] === "2026-12-25 Freitag (Feiertag)" && kal.length === 42 + 2 && kal.at(-1)!.startsWith("2027-04-01"), "Kalender für sechs Wochen mit Feiertagen, danach die Monatsersten", [kal.length, kal.at(-1), kal[3]]);
ok(kal.some((z) => z === "2026-12-28 Montag · KW 53") && kal.some((z) => z === "2027-01-04 Montag · KW 1") && kalenderFuerKi("2026-12-01", "AT").includes("2026-12-08 Dienstag (Feiertag)") && !kal.join().includes("2026-12-24 Donnerstag (Feiertag)"), "Kalenderwochen stimmen, Feiertage auch im Land des Leads");
const lang = kiNachrichten({ transkript: "x".repeat(50_000), beginn, lead: "L", angenommen: "mailbox" })[1].content;
ok(lang.length < 34_000 && /Mitte ausgelassen/.test(lang) && /10:15 Uhr/.test(lang) && /vermutet eine Mailbox/.test(lang), "lange Abschrift gekürzt, Uhrzeit in Berlin");
/** Strenges Schema: Jedes Objekt nennt alle Felder als Pflicht und verbietet weitere — sonst lehnt die KI-Schnittstelle es ab. */
const streng = (s: any, wo = "$"): string[] => {
  const typen = [s.type].flat(), f: string[] = [];
  if (typen.includes("object")) {
    if (s.additionalProperties !== false) f.push(wo);
    if (JSON.stringify(Object.keys(s.properties).sort()) !== JSON.stringify([...s.required].sort())) f.push(`${wo}.required`);
    for (const k of Object.keys(s.properties)) f.push(...streng(s.properties[k], `${wo}.${k}`));
  }
  if (typen.includes("array")) f.push(...streng(s.items, `${wo}[]`));
  return f;
};
ok(streng(DIALER_KI_SCHEMA).length === 0, "Schema ist streng", streng(DIALER_KI_SCHEMA));
let fragen = 0;
const fall = { transkript: T, beginn, lead: "x" };
const mitMail = (zusatz: string) => ({ ...basis, mail: { betreff: "Ablauf", text: GUT + zusatz, warum: "w", beleg: BELEG_MAIL } });
const e1 = await dialerKiAuswerten(fall, jetzt, async (_n, name) => { fragen++; return name === "mail_ueberarbeitet" ? { betreff: "Ablauf", text: GUT } : mitMail(" unverbindlich"); });
ok(e1.ki.mail && fragen === 2, "eine bemängelte Mail wird genau einmal überarbeitet", fragen);
const e2 = await dialerKiAuswerten(fall, jetzt, async (_n, name) => (name === "mail_ueberarbeitet" ? { betreff: "Ablauf", text: `${GUT} garantiert` } : mitMail(" garantiert")));
ok(!e2.ki.mail && e2.ki.ergebnis === "erreicht_interesse", "bleibt sie schlecht, fällt nur die Mail weg, nicht das Ergebnis");

console.log(`\n${rot === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${rot} rot`);
process.exit(rot ? 1 : 0);
