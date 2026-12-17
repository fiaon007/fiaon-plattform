// PRÜFSTAND E-570 (14.12.2026): Prüfung mit Vorgespräch — Regel ohne KI, KI-Antwort lesen, Zeilen für Mail/Aufgabe, Auftrag „Ergebnis melden“.
// Rein (ohne Datenbank, ohne Netz): env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin node_modules/.bin/tsx scripts/pruef-pruef-vorgespraech-e570.ts
const S = await import("../shared/fiaon-global-pruef-vorgespraech");
let gut = 0; const rot: string[] = [];
const ok = (b: unknown, t: string, f?: unknown) => { if (b) { gut++; console.log(`  ok    ${t}`); } else { rot.push(t); console.log(`  ROT   ${t}${f !== undefined ? `  →  ${JSON.stringify(f).slice(0, 400)}` : ""}`); } };
const fall = (o: Partial<Parameters<typeof S.einschaetzungRegel>[0]> = {}) => ({ name: "Anna Prüfmann", land: "DE", rahmenUsd: 250000, laufzeit: "10 Jahre", gesellschaft: "PRUEF LLC", vorgespraech: S.VORGESPRAECH_LEER, ...o });
const notiz = { text: "Firma seit 2015, Handwerk, Kapital für zwei Maschinen.", wer: "Daniel Stripling", am: "2026-12-14T09:00:00.000Z", art: "erreicht_interesse" };

console.log("\n── 1  Regel ohne KI");
const r0 = S.einschaetzungRegel(fall());
ok(r0.ampel === "gelb" && r0.quelle === "regel" && /Kein Vorgespräch/.test(r0.gruende[0]), "ohne Notizen: gelb, „Kein Vorgespräch“", r0);
ok(r0.fragen.some((f) => /Verwendungszweck/.test(f)) && r0.fragen.some((f) => /Reisepass/.test(f)), "fragt nach Vorhaben/Verwendungszweck und Pass");
const r1 = S.einschaetzungRegel(fall({ vorgespraech: { ...S.VORGESPRAECH_LEER, notizen: [notiz] } }));
ok(r1.ampel === "gelb" && /1 Notiz aus dem Vorgespräch/.test(r1.gruende[0]), "mit Notiz: gelb, nie grün ohne KI", r1);
// E-576 (17.12.2026): Österreich wie alle Klienten — vorher „rot“ (kein Honorarrechner-Land).
ok(S.einschaetzungRegel(fall({ land: "AT" })).ampel !== "rot", "Österreich wie alle Klienten (E-576): nicht rot");
ok(S.einschaetzungRegel(fall({ land: "US" })).ampel === "rot" && /Deutschland, Österreich und die Schweiz/.test(S.einschaetzungRegel(fall({ land: "US" })).gruende.join(" ")), "anderes Land: rot, mit Grund");
ok(/Deutschland, Österreich und der Schweiz/.test(S.EINSCHAETZUNG_SYSTEM), "KI-Anweisung nennt Österreich (E-576)");
ok(S.einschaetzungRegel(fall({ rahmenUsd: 600000 })).fragen.some((f) => /Jahresabschlüsse/.test(f)), "ab 500.000 $: Jahresabschlüsse/BWA anfordern");

console.log("\n── 2  KI-Antwort lesen");
const k = S.einschaetzungLesen('{"ampel":"grün","satz":"Plausibles Vorhaben.","gruende":["Firma seit 2015","Maschinen"],"fragen":["BWA 2025"]}');
ok(k?.ampel === "gruen" && k.quelle === "ki" && k.gruende.length === 2 && k.fragen[0] === "BWA 2025", "„grün“ mit Umlaut wird gelesen", k);
ok(S.einschaetzungLesen("```json\n{\"ampel\":\"rot\",\"satz\":\"Privater Konsum.\",\"gruende\":[],\"fragen\":[]}\n```")?.ampel === "rot", "JSON im Codeblock wird gelesen");
ok(S.einschaetzungLesen('{"ampel":"blau"}') === null && S.einschaetzungLesen("kein json") === null, "ungültige Ampel/kein JSON → null (dann gilt die Regel)");
ok((S.einschaetzungLesen(`{"ampel":"gelb","satz":"x","gruende":${JSON.stringify(["a", "b", "c", "d", "e", "f"])},"fragen":[]}`)?.gruende.length ?? 0) === 4, "höchstens vier Gründe");

console.log("\n── 3  Eingabe an die KI: ohne Mail und Telefon");
const ein = S.einschaetzungEingabe(fall({ vorgespraech: { anfrageId: 1, firmaId: 94, antworten: [{ frage: "Was planen Sie?", antwort: "Weg zum Kapital" }], notizen: [notiz] } }));
ok(/ANGEBOT: Anna Prüfmann · Land DE · Rahmen 250\.000 US-\$/.test(ein) && /FORMULAR:/.test(ein) && /VORGESPRÄCH/.test(ein) && /Maschinen/.test(ein), "Angebot, Formular und Vorgespräch stehen drin", ein.slice(0, 200));
ok(!/@|\+49/.test(ein), "keine E-Mail-Adresse, keine Telefonnummer");
ok(/Keine Aussagen zu Banken, Zinsen/.test(S.EINSCHAETZUNG_SYSTEM) && /Erfinde keine Tatsachen/.test(S.EINSCHAETZUNG_SYSTEM), "Anweisung: nichts erfinden, nichts zu Banken/Zinsen");

console.log("\n── 4  Zeilen für Mail und Aufgabe");
const z = S.pruefZeilen({ anfrageId: 1, firmaId: 94, antworten: [{ frage: "Wann?", antwort: "sofort" }], notizen: [notiz] }, k!);
ok(/^EINSCHÄTZUNG \(KI — eine Lesehilfe, keine Entscheidung\): GRÜN/.test(z[0]), "Kopfzeile: Quelle, Lesehilfe, Ampel", z[0]);
ok(z.some((x) => /VORGESPRÄCH \(aus der Cockpit-Karte K94\)/.test(x) && /14\.12\. Daniel Stripling/.test(x)), "Vorgespräch mit Karte, Tag und Person");
ok(S.pruefZeilen(S.VORGESPRAECH_LEER, r0).some((x) => /In der Cockpit-Karte ist nichts erfasst/.test(x)), "leer: sagt es offen");

console.log("\n── 5  Auftrag „Ergebnis melden“");
const a = S.ergebnisAuftrag({ angenommen: true, name: "Anna Prüfmann", ref: "FIAON-IA-X", mailRaus: true });
ok(/angenommen — heute anrufen/.test(a.titel) && /Gratuliere/.test(a.text) && /Reisepass/.test(a.text), "angenommen: gratulieren, Rechnung, Pass", a);
const b = S.ergebnisAuftrag({ angenommen: false, name: "Anna Prüfmann", ref: "FIAON-IA-X", mailRaus: false });
ok(/nicht angenommen/.test(b.titel) && /keine Gründe/i.test(b.text) && /NICHT raus/.test(b.text) && !/Gratuliere/.test(b.text), "abgelehnt: freundlich, ohne Gründe, sagt ob Mail raus", b);
ok(S.ergebnisSchluessel("fiaon-ia-x") === "global:FIAON-IA-X:ergebnis-melden", "Schlüssel beginnt mit „global:“ (idempotent)");
// E-584 (17.12.2026): Prüfung VOR dem Auftrag — „freigegeben“ statt „angenommen“, die Unterschrift kommt erst noch.
const c = S.ergebnisAuftrag({ angenommen: true, name: "Anna Prüfmann", ref: "FIAON-IA-X", mailRaus: false, stufe: "anfrage" });
ok(/ist freigegeben — heute anrufen/.test(c.titel) && /unterschreiben dort/.test(c.text) && /js@/.test(c.text) && !/angenommen/.test(c.titel) && !/Gratuliere — wir haben Ihren Auftrag/.test(c.text), "Anfrage freigegeben: anrufen, er unterschreibt noch selbst, Mail aus js@", c);
const d = S.ergebnisAuftrag({ angenommen: false, name: "Anna Prüfmann", ref: "FIAON-IA-X", mailRaus: false, stufe: "anfrage" });
ok(/nicht freigegeben/.test(d.titel) && /keine Gründe/i.test(d.text) && /keine Kosten/.test(d.text) && !/Gratuliere/.test(d.text), "Anfrage nicht freigegeben: freundlich, ohne Gründe, keine Kosten", d);
for (const t of [a.text, b.text, c.text, d.text]) ok(!/bis zu|garantiert|Festpreis|unverbindlich|Bank entscheidet/i.test(t), "Wortwand im Auftrag eingehalten");

console.log("\n── 6  Kontaktdaten weg, Reihenfolge");
ok(S.ohneKontakt("meldet Störung bei 015224672106 und nennt +49 151 1449 7624, mail a.b@x.de") === "meldet Störung bei [Nummer] und nennt [Nummer], mail [E-Mail]", "Nummern und Mail-Adressen geschwärzt", S.ohneKontakt("meldet Störung bei 015224672106 und nennt +49 151 1449 7624, mail a.b@x.de"));
ok(S.ohneKontakt("Kapital ab 200.000 USD, seit 2012, 8 Mitarbeiter") === "Kapital ab 200.000 USD, seit 2012, 8 Mitarbeiter", "Beträge und Jahreszahlen bleiben");
const ord = S.notizenOrdnen([
  { text: "Mara A", wer: "Mara (WhatsApp)", am: "2026-12-11T10:00:00Z", art: "erzaehlt" },
  { text: "Mara A", wer: "Mara (WhatsApp)", am: "2026-12-11T09:00:00Z", art: "erzaehlt" },
  { text: "Daniel alt", wer: "Daniel Stripling", am: "2026-11-27T10:00:00Z", art: "erzaehlt" },
  { text: "Flo neu", wer: "Florentine Lombardi", am: "2026-12-10T10:00:00Z", art: "gespraech_gefuehrt" },
]);
ok(ord.map((x) => x.text).join("|") === "Flo neu|Daniel alt|Mara A", "Menschen zuerst (neueste oben), Doppelte weg, Mara danach", ord.map((x) => x.text));

console.log(rot.length ? `\nROT: ${gut} ok, ${rot.length} rot.` : `\nGRÜN: ${gut} ok, 0 rot.`);
process.exit(rot.length ? 1 : 0);
