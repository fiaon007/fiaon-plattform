// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-579 (17.12.2026): ANGEBOTSLISTE, NAMENSSUCHE, KOPF DER KUNDENAKTE
//
// Ohne Datenbank, ohne Netz, ohne Schlüssel:
//   A  Suche: Groß/klein, Umlaute (ü = ue, Toleranz u), ß, Akzente, Reihenfolge („Vorname Nachname“ = „Nachname, Vorname“),
//      Bindestriche, zusammengeschrieben (nie über Feldgrenzen), E-Mail, Angebots-Nummer, Telefonnummer (Vorwahl, Nullen)
//   B  Suchfelder eines Angebots: Namen, Vertretung, Firma — nie Geburtsdatum, Anschrift, Ausweis
//   C  Gruppen und Reiter: eingereicht (E-540 und E-550), offen, angenommen, beendet; Standard „offen + eingereicht“; Zähler
//   D  Reihenfolge: eingereicht (kürzeste Frist) → offen (läuft zuerst ab) → angenommen (jüngstes) → beendet (zuletzt beendet)
//   E  Kopf der Akte: welches Angebot, die Zeile, nächster Rückruf (vereinbart vor Wiedervorlage, überfällig), letztes Gespräch
//   F  Zuordnung Angebot → Karte (nur lesen): Person, E-Mail, Nummer ohne widersprechende E-Mail
//   G  Quelltext: Chefbüro, Office-Seite, Karte, Server-Liste, Global-Liste, Rundgänge, kein Blau im neuen Office-Teil
//   H  Wortregel: keine echten Namen, keine festen Mitarbeiter-Nummern in den neuen Dateien
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-angebotsliste-e579.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

for (const k of ["BREVO_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "AIRWALLEX_API_KEY"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft ohne Schlüssel.`); process.exit(2); }
}
globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

let gut = 0; const rot: string[] = [];
const ok = (bed: unknown, text: string, fund?: unknown) => {
  if (bed) { gut++; console.log(`  ok    ${text}`); } else { rot.push(text); console.log(`  ROT   ${text}${fund !== undefined ? `  →  ${JSON.stringify(fund).slice(0, 400)}` : ""}`); }
};
const gleich = (a: unknown, b: unknown, text: string) => ok(JSON.stringify(a) === JSON.stringify(b), text, { ist: a, soll: b });
const datei = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

const L = await import("../shared/fiaon-angebotsliste");

// ── A ───────────────────────────────────────────────────────────────────────
console.log("\n── A  Suche");
gleich(L.suchText("  Jürgen-Müller,  Straße "), "juergen mueller strasse", "Suchform: klein, ü→ue, ß→ss, Satzzeichen → Leerzeichen");
gleich(L.suchText("Zoë Ångström"), "zoe angstroem", "Akzente fallen weg (ö bleibt oe)");
gleich(L.suchText("Müller"), "mueller", "zerlegtes ü (u + Trema) zählt wie ü");
gleich([L.suchText(null), L.suchText(undefined), L.suchText({}), L.suchText(42)], ["", "", "", "42"], "null/Objekt leer, Zahl als Text");
const person = ["Max Mustermann-Schulz", "Beispiel GmbH", "max.m@beispiel.de", "+49 151 2345678", "FIAON-IA-C96A5B0"];
const fall = (q: string) => L.suchePasst(person, q);
ok(fall(""), "leere Suche passt immer");
ok(fall("   ") && fall("--"), "nur Leerzeichen/Satzzeichen = keine Suche");
ok(fall("max mustermann"), "Vorname Nachname");
ok(fall("Mustermann, Max"), "„Nachname, Vorname“ (Komma)");
ok(fall("MUSTERMANN max"), "Groß/klein und Reihenfolge egal");
ok(fall("schulz"), "Teil eines Doppelnamens");
ok(fall("Mustermann Schulz") && fall("mustermannschulz"), "Bindestrich als Leerzeichen und zusammengeschrieben");
ok(!fall("max meier"), "ein Wort fehlt → kein Treffer");
ok(fall("beispiel gmbh") && fall("beispiel"), "Firma");
ok(fall("max.m@beispiel.de") && fall("max.m@"), "E-Mail ganz und angefangen");
ok(fall("C96A5B0") && fall("ia-c96a5b0") && fall("iac96a5b0") && fall("fiaon ia c96"), "Angebots-Nummer: Teil, mit Bindestrich, zusammengeschrieben");
ok(fall("0151 2345678") && fall("01512345678") && fall("+49 151 234") && fall("0049151234"), "Telefon: 0151 …, +49 151 …, 0049 … — nur Ziffern zählen");
ok(!fall("0152 2345678"), "andere Nummer → kein Treffer");
ok(!L.suchePasst(["Anna", "1234"], "12345"), "kurze Ziffern im Feld zählen nicht als Nummer");
const umlaut = ["Jürgen Müller", "Größe & Söhne"];
ok(L.suchePasst(umlaut, "müller") && L.suchePasst(umlaut, "mueller") && L.suchePasst(umlaut, "muller") && L.suchePasst(umlaut, "MULLER juergen"), "Umlaut: müller = mueller = muller");
ok(L.suchePasst(["Hans Mueller"], "müller") && L.suchePasst(["Hans Mueller"], "muller"), "gespeichert „Mueller“: findet „müller“ und „muller“");
ok(L.suchePasst(umlaut, "groesse") && L.suchePasst(umlaut, "größe") && L.suchePasst(umlaut, "grosse"), "ß und ö");
ok(!L.suchePasst(["Anna Ber", "Gerd Lin"], "berger"), "zusammengeschrieben nie über Feldgrenzen hinweg");
ok(!L.suchePasst([null, undefined, ""], "anna"), "leere Felder → kein Treffer");
ok(L.sucheLesen("0151 234 567")?.telefon === "151234567" && L.sucheLesen("max 0151 2345")?.telefon === null, "Nummer erkannt nur ohne Buchstaben");
gleich([L.telefonKern("+49 (0)151-2345678"), L.telefonKern("0041 79 123 45 67"), L.telefonKern("0043 664 1234567"), L.telefonKern("0151 2345678")], ["01512345678".replace(/^0/, ""), "791234567", "6641234567", "1512345678"], "Telefonkern: Vorwahl 49/41/43 und führende Nullen weg");
ok(L.sucheLesen("x".repeat(500))!.kompakt.length <= L.SUCHE_MAX_LAENGE, "Suche auf 120 Zeichen begrenzt");

// ── B ───────────────────────────────────────────────────────────────────────
console.log("\n── B  Suchfelder eines Angebots");
const felder = L.angebotSuchFelder({
  kundeName: "Erika Beispiel (privat)", ref: "FIAON-IA-AB12",
  kunde: JSON.stringify({ vorname: "Erika", nachname: "Beispiel", email: "e@beispiel.de", telefon: "+43 664 1112223", geburtsdatum: "1980-01-02",
    strasse: "Musterweg 1", plz: "1010", anschrift: "Musterweg 1, 1010 Wien", ausweisNr: "X123", firma: { name: "Beispiel KG", sitz: "Wien" },
    vertretung: { vorname: "Otto", nachname: "Vertreter", geburtsdatum: "1970-05-06" } }),
});
ok(felder.includes("Erika") && felder.includes("Beispiel") && felder.includes("Beispiel KG") && felder.includes("Otto") && felder.includes("Vertreter"), "Namen, Firma (Objekt) und Vertretung sind dabei", felder);
ok(felder.includes("e@beispiel.de") && felder.includes("+43 664 1112223") && felder.includes("FIAON-IA-AB12"), "E-Mail, Telefon, Nummer sind dabei");
ok(!felder.some((f) => /1980|1970|Musterweg|1010|X123/.test(f)), "nie Geburtsdatum, Straße, PLZ, Anschrift, Ausweis", felder);
ok(L.suchePasst(felder, "vertreter otto") && L.suchePasst(felder, "664 1112223") && !L.suchePasst(felder, "musterweg"), "Suche über diese Felder");
gleich(L.angebotSuchFelder({ kunde: "kaputt{" }), [], "kaputtes Kundenobjekt → leer, kein Absturz");

// ── C ───────────────────────────────────────────────────────────────────────
console.log("\n── C  Gruppen und Reiter");
gleich([
  L.angebotGruppe({ status: "eingereicht" }), L.angebotGruppe({ status: "offen", anfrageStand: "eingereicht" }), L.angebotGruppe({ status: "offen", zurPruefung: true }),
  L.angebotGruppe({ status: "offen", anfrageStand: "freigegeben" }), L.angebotGruppe({ status: "offen" }), L.angebotGruppe({ status: "angenommen" }),
  L.angebotGruppe({ status: "abgelaufen" }), L.angebotGruppe({ status: "zurueckgezogen" }), L.angebotGruppe({ status: "???" }),
], ["eingereicht", "eingereicht", "eingereicht", "offen", "offen", "angenommen", "beendet", "beendet", "beendet"], "Gruppe je Status (E-540 eingereicht, E-550 Anfrage wartet)");
gleich(L.ANGEBOT_SICHT_STANDARD, "aktuell", "Standard: offen + eingereicht");
gleich(L.ANGEBOT_SICHTEN.map((s) => s.key), ["aktuell", "eingereicht", "offen", "angenommen", "beendet", "alle"], "Reiter in dieser Reihenfolge");
ok(L.ANGEBOT_SICHTEN.find((s) => s.key === "beendet")?.text === "Abgelaufen / zurückgezogen" && L.ANGEBOT_SICHTEN.find((s) => s.key === "eingereicht")?.text === "Zur Prüfung eingereicht", "Reiter-Texte wie besprochen");
ok(L.sichtPasst("aktuell", "offen") && L.sichtPasst("aktuell", "eingereicht") && !L.sichtPasst("aktuell", "angenommen") && !L.sichtPasst("aktuell", "beendet"), "„aktuell“ = offen + eingereicht");
ok(L.sichtPasst("alle", "beendet") && L.sichtPasst("angenommen", "angenommen") && !L.sichtPasst("offen", "eingereicht"), "einzelne Reiter und „alle“");
gleich([L.sichtLesen("angenommen"), L.sichtLesen("quatsch"), L.sichtLesen(null, "alle")], ["angenommen", "aktuell", "alle"], "Sicht lesen: Unbekanntes → Standard");
gleich(L.sichtenZaehlen(["offen", "offen", "eingereicht", "angenommen", "beendet", "beendet"]), { aktuell: 3, eingereicht: 1, offen: 2, angenommen: 1, beendet: 2, alle: 6 }, "Zähler je Reiter");

// ── D ───────────────────────────────────────────────────────────────────────
console.log("\n── D  Reihenfolge");
const liste = [
  { id: 1, gruppe: "offen" as const, gueltigBis: "2026-12-30" },
  { id: 2, gruppe: "beendet" as const, gueltigBis: "2026-12-01" },
  { id: 3, gruppe: "eingereicht" as const, frist: "2026-12-22" },
  { id: 4, gruppe: "angenommen" as const, angenommenAm: "2026-12-10T10:00:00Z" },
  { id: 5, gruppe: "offen" as const, gueltigBis: "2026-12-18" },
  { id: 6, gruppe: "eingereicht" as const, frist: "2026-12-19" },
  { id: 7, gruppe: "angenommen" as const, angenommenAm: "2026-12-15T10:00:00Z" },
  { id: 8, gruppe: "beendet" as const, gueltigBis: "2026-12-14" },
  { id: 9, gruppe: "offen" as const, gueltigBis: null },
];
gleich(L.angeboteOrdnen(liste).map((x) => x.id), [6, 3, 5, 1, 9, 7, 4, 8, 2], "eingereicht (Frist) → offen (läuft ab, ohne Datum zuletzt) → angenommen (jüngstes) → beendet (zuletzt beendet)");

// ── E ───────────────────────────────────────────────────────────────────────
console.log("\n── E  Kopf der Akte");
const heute = "2026-12-17";
gleich([L.tagWort("2026-12-17", heute), L.tagWort("2026-12-18", heute), L.tagWort("2026-12-16", heute), L.tagWort("2026-12-21", heute), L.tagWort(null, heute)], ["heute", "morgen", "gestern", "Mo., 21.12.", "—"], "Tag in Worten");
const ang = (x: Partial<import("../shared/fiaon-angebotsliste").KopfAngebotEin>) => ({ id: 1, ref: "R", art: "Kapital-Angebot", status: "offen", gruppe: "offen" as const, gueltigBis: null, angenommenAm: null, auftragRef: null, frist: null, ...x });
const wahl = L.kopfAngebotWaehlen([ang({ id: 1, gruppe: "beendet", status: "abgelaufen" }), ang({ id: 2, gruppe: "offen", gueltigBis: "2026-12-20" }), ang({ id: 3, gruppe: "eingereicht", status: "eingereicht", frist: "2026-12-23" })]);
ok(wahl.haupt?.id === 3 && wahl.weitere === 2, "Kopf nimmt das eingereichte vor dem offenen, zählt die weiteren", wahl);
gleich(L.kopfAngebotZeile(ang({ gruppe: "eingereicht", status: "eingereicht", frist: "2026-12-23" }), heute), { zeile: "Zur Prüfung eingereicht · Justin entscheidet bis Mi., 23.12. (noch 6 Tage)", ton: "warn" }, "Zeile eingereicht");
gleich(L.kopfAngebotZeile(ang({ gruppe: "eingereicht", status: "offen", frist: "2026-12-18" }), heute).ton, "rot", "eingereicht, Frist morgen → rot");
gleich(L.kopfAngebotZeile(ang({ gueltigBis: "2026-12-20" }), heute), { zeile: "Offen · gültig bis So., 20.12. (noch 3 Tage)", ton: "still" }, "Zeile offen");
gleich(L.kopfAngebotZeile(ang({ gueltigBis: "2026-12-18" }), heute), { zeile: "Offen · gültig bis morgen", ton: "warn" }, "offen, läuft morgen ab → bernstein");
gleich(L.kopfAngebotZeile(ang({ gruppe: "angenommen", status: "angenommen", angenommenAm: "2026-12-10T09:00:00Z" }), heute), { zeile: "Angenommen am Do., 10.12.", ton: "gut" }, "Zeile angenommen");
gleich([L.kopfAngebotZeile(ang({ gruppe: "beendet", status: "zurueckgezogen" }), heute).zeile, L.kopfAngebotZeile(ang({ gruppe: "beendet", status: "abgelaufen", gueltigBis: "2026-12-14" }), heute).zeile], ["Zurückgezogen", "Abgelaufen am Mo., 14.12."], "Zeile beendet");

const rr = L.naechsterRueckruf([
  { tag: "2026-12-20", zeit: null, wer: null, quelle: "wiedervorlage" },
  { tag: "2026-12-19", zeit: "10:30", wer: "Anna", quelle: "angebot" },
  { tag: "2026-12-21", zeit: "09:00", wer: "Ben", quelle: "karte" },
], heute);
gleich(rr && { zeile: rr.zeile, ton: rr.ton }, { zeile: "Rückruf Sa., 19.12., 10:30 Uhr (Anna)", ton: "still" }, "frühester vereinbarter Rückruf, die Wiedervorlage zählt dann nicht");
gleich(L.naechsterRueckruf([{ tag: "2026-12-16", zeit: "15:00", wer: "Anna", quelle: "karte" }], heute)?.zeile, "Rückruf gestern, 15:00 Uhr (Anna) — überfällig", "überfälliger Rückruf");
gleich(L.naechsterRueckruf([{ tag: "2026-12-17", zeit: null, wer: "Anna", quelle: "karte" }], heute)?.ton, "warn", "Rückruf heute → bernstein");
gleich(L.naechsterRueckruf([{ tag: "2026-12-19", zeit: null, wer: null, quelle: "wiedervorlage" }], heute)?.zeile, "Wiedervorlage Sa., 19.12.", "nur Wiedervorlage → heißt auch so, ohne Namen");
gleich([L.naechsterRueckruf([], heute), L.naechsterRueckruf([{ tag: "kaputt", zeit: null, wer: null, quelle: "karte" }, { tag: "2026-12-19", zeit: "25 Uhr", wer: null, quelle: "karte" }], heute)], [null, null], "nichts Lesbares → null");

const berlinTag = (iso: string) => iso.slice(0, 10);
const g = L.letztesGespraech([
  { am: "2026-12-15T09:00:00Z", ergebnis: "Anruf: nicht erreicht", wer: "Ben", notiz: null, quelle: "karte" },
  { am: "2026-12-16T14:20:00Z", ergebnis: "Anruf zum Angebot: Erreicht", wer: "Anna", notiz: "  will  mit dem Steuerberater sprechen ", quelle: "angebot" },
  { am: "kaputt", ergebnis: "x", wer: null, notiz: null, quelle: "karte" },
], heute, berlinTag);
gleich(g && { zeile: g.zeile, notiz: g.notiz }, { zeile: "Anruf zum Angebot: Erreicht · gestern · Anna", notiz: "will mit dem Steuerberater sprechen" }, "letztes Gespräch: das jüngste, Notiz gesäubert");
ok((L.letztesGespraech([{ am: "2026-12-16T14:20:00Z", ergebnis: "x", wer: null, notiz: "a".repeat(400), quelle: "karte" }], heute, berlinTag)?.notiz ?? "").length === 220, "Notiz auf 220 Zeichen gekürzt");
gleich([L.vornameAus("  Max  Beispiel "), L.vornameAus(""), L.vornameAus(null)], ["Max", null, null], "nur der Vorname");

// ── F ───────────────────────────────────────────────────────────────────────
console.log("\n── F  Zuordnung Angebot → Karte (nur lesen)");
const K = await import("../server/lib/fiaon-akte-kopf");
const karte = { personId: 7, email: "a@b.de", telefon: "+49 151 2345678" };
ok(K.angebotGehoertZurKarte({ personId: 7, email: null, telefon: null }, karte), "dieselbe Person");
ok(K.angebotGehoertZurKarte({ personId: null, email: "A@B.de", telefon: null }, karte), "dieselbe E-Mail (Groß/klein egal)");
ok(K.angebotGehoertZurKarte({ personId: null, email: null, telefon: "0151 2345678" }, karte), "dieselben letzten neun Ziffern");
ok(!K.angebotGehoertZurKarte({ personId: null, email: "x@y.de", telefon: "0151 2345678" }, karte), "gleiche Nummer, aber andere E-Mail → nicht zuordnen");
ok(!K.angebotGehoertZurKarte({ personId: 8, email: null, telefon: null }, { personId: 7, email: null, telefon: null }), "andere Person, sonst nichts → nein");
ok(!K.angebotGehoertZurKarte({ personId: null, email: null, telefon: null }, { personId: null, email: null, telefon: null }), "leer zu leer → nein");

// ── G ───────────────────────────────────────────────────────────────────────
console.log("\n── G  Quelltext");
const chef = datei("client/src/components/admin/ChefGlobalAngebote.tsx");
ok(/suchePasst\(e\.felder, q\)/.test(chef) && /angebotSuchFelder\(\{ kundeName: a\.kundeName, ref: a\.ref, kunde: a\.kunde \}\)/.test(chef), "Chefbüro: Suche über Name, Nummer und Kundenobjekt");
ok(/ANGEBOT_SICHTEN\.map/.test(chef) && /sichtenZaehlen\(treffer\.map/.test(chef) && /angeboteOrdnen\(treffer\.filter/.test(chef), "Chefbüro: Reiter mit Zählern (mit der Suche) und Reihenfolge");
ok(/\{sichtbar\.map\(\(\{ a \}\) => <Fragment/.test(chef) && !/\{liste\.map\(\(a\) => <Fragment/.test(chef), "Chefbüro: die Blöcke zeigen nur den gewählten Reiter");
ok(/zurPruefung\.length > 0 &&/.test(chef) && /eintraege\.filter\(\(e\) => e\.gruppe === "eingereicht"\)/.test(chef), "Chefbüro: „Wartet auf deine Prüfung“ zählt ohne Suche und Reiter");
ok(/get\("angebot"\)\) return "alle"/.test(chef) && /nur === "partner" \? "alle" : "aktuell"/.test(chef), "Chefbüro: ?angebot= öffnet „Alle“, Geschäftspartner Standard „Alle“");
ok(!/data-angebot=\{e\./.test(chef) && /data-al-ref=\{e\.a\.ref\}/.test(chef), "Übersicht trägt kein data-angebot (der Sprung trifft den Block)");
const css = datei("client/src/styles/chef-global.css");
const e579css = css.slice(css.indexOf("E-579"));
ok(/\.cg-al-bg-reiter/.test(e579css) && !/class(Name)?=\{?"?cg-al-reiter-knopf/.test(chef), "Chefbüro-Knöpfe tragen „bg-“ (sonst färbt das Glas sie um)");
const office = datei("client/src/pages/agent/global-angebote.tsx");
ok(/suchePasst\(\[z\.kunde, z\.firma, z\.angebotRef, z\.email, z\.telefon\], q\)/.test(office) && !/toLowerCase\(\)\.includes\(q\)/.test(office), "Office: tolerante Suche statt includes()");
ok(/REITER\.map/.test(office) && /"Offen \+ eingereicht"/.test(office) && /"Abgelaufen"/.test(office), "Office: Reiter offen/eingereicht/abgelaufen");
ok(/z\.unterschrieben \? <small className="bo-hinweis">/.test(office) && /offen === z\.id && !z\.unterschrieben/.test(office), "Office: unterschrieben → kein Ergebnis-Knopf (Schreibweg nur offen)");
ok(/get\("angebot"\)/.test(office) && /useState<Reiter>\(ausLink \? "alle" : "aktuell"\)/.test(office), "Office: ?angebot= aus der Karte");
const bo = datei("server/lib/fiaon-global-backoffice.ts");
ok(/const stati = nurId == null \? \["offen", "eingereicht"\] : \["offen"\];/.test(bo) && /WHERE id = \$\{id\} AND status = 'offen'/.test(bo), "Server: Liste offen + eingereicht, Schreibweg weiter nur offen");
ok(/unterschrieben: String\(a\.status\) === "eingereicht"/.test(bo) && /gruppe: gruppe === "eingereicht" \? "eingereicht"/.test(bo), "Server: Gruppe und „unterschrieben“ je Zeile");
const firmenRoute = datei("server/routes/fiaon-firmen.ts");
ok((firmenRoute.match(/akteKopfFuer\(firma, req\)/g) ?? []).length === 2, "Karte: beide Wege (Firma, Person) liefern den Kopf");
ok(/darfAngebote: ich\.darfAngebote/.test(firmenRoute) && /catch \(err\) \{\s*console\.error\("\[FIRMEN\] Kopf der Akte:"/.test(firmenRoute), "Karte: Link nur mit Angebots-Zugriff, Fehler brechen die Karte nie");
const kopfLib = datei("server/lib/fiaon-akte-kopf.ts");
ok(!/\b(INSERT|UPDATE|DELETE)\b/.test(kopfLib.replace(/\/\/.*$/gm, "")), "Kopf-Server: nur Lesen (kein INSERT/UPDATE/DELETE)");
ok(/a\.fassung NOT LIKE 'IA-KOOP%'/.test(kopfLib), "Kopf-Server: keine Kooperationen");
const firmen = datei("client/src/pages/agent/firmen.tsx");
ok(/<AkteKopf kopf=\{kopf\} \/>/.test(firmen) && (firmen.match(/setKopf\((r|neu)\.json\.kopf \?\? null\)/g) ?? []).length >= 4 && /setLead\(null\); setKopf\(null\);/.test(firmen), "Karte: Kopf oben, nach jedem Laden frisch, beim Wechsel geleert");
const kopfTsx = datei("client/src/components/agent/AkteKopf.tsx");
ok(/const sicher = \(l: string \| null \| undefined\)/.test(kopfTsx) && /Kein Rückruf vereinbart/.test(kopfTsx) && /Noch kein Gespräch eingetragen/.test(kopfTsx), "Kopf: nur geprüfte Office-Links, ehrliche Leer-Sätze");
const logik = datei("client/src/pages/agent/global-logik.ts");
ok(/suchePasst\(\[z\.firma, z\.kunde, z\.ort, z\.ref/.test(logik) && /kunde: txt\(o\.kunde\)/.test(logik), "Global-Liste (Office): Name des Kunden in Zeile und Suche");
const bereich = datei("server/lib/fiaon-global-bereich.ts");
ok(/g\.ansprechpartner,/.test(bereich) && /\.\.\.\(kunde \? \{ kunde \} : \{\}\)/.test(bereich), "Global-Liste (Server): nur der Name, keine Kontaktdaten");
ok(/suchePasst\(\[z\.m\.llc, z\.m\.firma, z\.m\.kunde, z\.m\.ref, z\.m\.email\], q\)/.test(datei("client/src/components/admin/ChefGlobalKunden.tsx")), "Chefbüro-Kundenraum: tolerante Suche");
const rg = datei("client/src/pages/agent/rundgaenge.ts");
ok(/ziel: "\.bo-reiter"/.test(rg) && /ziel: "\.ak-kopf"/.test(rg) && /den Namen des Kunden \(auch „Nachname Vorname“\)/.test(rg), "Rundgänge mitgezogen: Offene Angebote, Firmen, Global");
// E-567: Der Raum hat einen eigenen Rundgang — auch der muss die Reiter und die tolerante Suche erklären.
const rgAng = datei("client/src/pages/agent/rundgang-global-angebote.ts");
ok(/ziel: '\[data-fiaon="ga-reiter"\]'/.test(rgAng) && /data-fiaon="ga-reiter"/.test(office) && /„Muller“ findet „Müller“/.test(rgAng), "Eigener Rundgang der Angebotsliste: Schritt zu den Reitern, Ziel steht auf der Seite");
const ohneBlau = (t: string) => !/#2563eb|#3b82f6|#1d4ed8|#93c5fd|#60a5fa|#9fc4ff|rgba\(40,\s*141,\s*250|rgba\(37,\s*99,\s*235|rgba\(126,\s*180,\s*255|rgba\(96,\s*165,\s*250/i.test(t);
const boCss = datei("client/src/styles/office-backoffice.css");
ok(ohneBlau(datei("client/src/styles/office-akte-kopf.css")) && ohneBlau(boCss.slice(boCss.indexOf("E-579"))), "neuer Office-Teil ohne Blau (E-567)");

// ── H ───────────────────────────────────────────────────────────────────────
console.log("\n── H  Wortregel");
const neu = [
  "shared/fiaon-angebotsliste.ts", "server/lib/fiaon-akte-kopf.ts", "client/src/components/agent/AkteKopf.tsx", "client/src/styles/office-akte-kopf.css",
  "scripts/pruef-angebotsliste-e579.ts",
];
const sperrDatei = process.env.PRUEF_SPERRWOERTER || resolve(process.env.HOME || ".", ".fiaon-pruef-sperrwoerter");
const sperr = (() => { try { return readFileSync(sperrDatei, "utf8").split(/\r?\n/).map((z) => z.trim()).filter((z) => z && !z.startsWith("#")); } catch { return [] as string[]; } })();
const namen = sperr.length ? new RegExp(sperr.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")) : null;
if (!namen) console.log("  ÜBERSPRUNGEN  Namens-Prüfung: keine lokale Sperrwort-Datei gefunden.");
for (const p of neu) {
  const t = datei(p);
  if (namen) ok(!namen.test(t), `${p}: keine echten Namen`);
  ok(!/(agent_?id|agentId|zustaendig_agent_id)\s*(===?|=)\s*\d/i.test(t) && !/IN \(\s*\d/.test(t), `${p}: keine fest eingetragene Mitarbeiter-Nummer`);
}

console.log(`\n${rot.length ? "ROT" : "GRÜN"}: ${gut} ok, ${rot.length} rot`);
if (rot.length) { for (const r of rot) console.log(`  - ${r}`); process.exit(1); }
