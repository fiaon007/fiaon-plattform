// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-554 (08.12.2026): BACK OFFICE FÜR FIAON GLOBAL + ERGEBNIS AN OFFENEN ANGEBOTEN
//
// Ohne Datenbank, ohne Netz, ohne Schlüssel:
//   A  Einstellung lesen (backofficeIdsLesen) — auch doppelt verpackt, Müll zählt nicht
//   B  Zugriffsmatrix: Leitung, zuständig, Back Office, fremd, Ansicht — Akte, Raum, Seite (A), Liste (B)
//   C  „Wartet auf mich“
//   D  Kontakt eines Angebots: nie Geburtsdatum, Anschrift, Ausweise
//   E  Ergebnis → Cockpit-Weg, Kartenzuordnung, Chef-Verlauf
//   F  Quelltext: Routen hinter requireAgent, Wand mit Aktion, Einstellung, Client-Routen, Leiste, Rundgang, Neuigkeit
//   G  Wortregel: kein Partnername, keine Personen-Kennung, keine echten Namen in den neuen Dateien
//   H  Nachbesserung 2 (Sicherheitsprüfung 08.12.): je Fund 1–9 ein Fall — Dokumentarten, Unterschrift, Kartenzuordnung,
//      Startgespräch-Token, Beträge (realistische Objekte), Ergebnis-Reihenfolge, ITIN-Stand, Entfernen, Liste (B)
//   I  Nachbesserung 3 (Nachprüfung 08.12.): Commit-Botschaften ohne echte Namen (git log origin/main..HEAD), offene
//      Unterschrifts-Anforderung nicht löschbar, Bedienelemente der beschränkten Sicht, Neuigkeit wie der Rundgang
//   env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin node_modules/.bin/tsx scripts/pruef-e554-cockpit.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

for (const k of ["DATABASE_URL", "BREVO_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "AIRWALLEX_API_KEY"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft ohne Schlüssel.`); process.exit(2); }
}
globalThis.fetch = (async () => { throw new Error("Prüfstand: kein Netz"); }) as typeof fetch;

let gut = 0; const rot: string[] = [];
const ok = (bed: unknown, text: string, fund?: unknown) => {
  if (bed) { gut++; console.log(`  ok    ${text}`); } else { rot.push(text); console.log(`  ROT   ${text}${fund !== undefined ? `  →  ${JSON.stringify(fund).slice(0, 400)}` : ""}`); }
};
const gleich = (a: unknown, b: unknown, text: string) => ok(JSON.stringify(a) === JSON.stringify(b), text, { ist: a, soll: b });
const datei = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

const B = await import("../shared/fiaon-global-backoffice");
const R = await import("../server/lib/fiaon-global-bereich-regeln");

// ── A ───────────────────────────────────────────────────────────────────────
console.log("\n── A  Einstellung global_backoffice_agent_ids");
gleich(B.BACKOFFICE_SETTING, "global_backoffice_agent_ids", "Schlüssel heißt global_backoffice_agent_ids");
gleich(B.backofficeIdsLesen("[7, 9]"), [7, 9], "JSON-Liste");
gleich(B.backofficeIdsLesen(JSON.stringify("[9, 7, 7]")), [7, 9], "doppelt verpackt, Doppelte weg, sortiert");
gleich(B.backofficeIdsLesen("7"), [7], "einzelne Zahl");
gleich(B.backofficeIdsLesen('[0, -1, 1.5, "3", null, "x", true]'), [3], "nur positive ganze Zahlen (auch als Ziffern-Text)");
gleich([B.backofficeIdsLesen(""), B.backofficeIdsLesen(null), B.backofficeIdsLesen(undefined), B.backofficeIdsLesen("kaputt["), B.backofficeIdsLesen("{\"a\":1}")], [[], [], [], [], []], "leer, null, kaputt, Objekt → niemand");

// ── B ───────────────────────────────────────────────────────────────────────
console.log("\n── B  Zugriffsmatrix");
const leitung = { agentId: 1, rolle: "vertriebsleiter" };
const admin = { agentId: 2, rolle: "admin" };
const zust = { agentId: 3, rolle: "agent" };
const bo = { agentId: 4, rolle: "agent", backoffice: true };
const fremd = { agentId: 5, rolle: "agent" };
// Ansicht: Die Route nimmt Chef-Token und Verwaltungs-Code weg (chef/adminCode false) — Back Office bleibt (hängt an der Person).
const ansichtFremd = { agentId: 5, rolle: "agent", chef: false, adminCode: false };
const ansichtBo = { agentId: 4, rolle: "agent", chef: false, adminCode: false, backoffice: true };
const ZUST = 3;
ok(R.globalOfficeSiehtAlle(bo) === null, "Back Office ist KEINE Leitung (globalOfficeSiehtAlle bleibt Maßstab für (B))");
gleich(R.globalOfficeAktenAlle(bo), "backoffice", "Back Office sieht alle Akten (globalOfficeAktenAlle)");
gleich([R.globalOfficeAktenAlle(leitung), R.globalOfficeAktenAlle(admin), R.globalOfficeAktenAlle(fremd)], ["vertriebsleitung", "vertriebsleitung", null], "Leitung ja, fremd nein");
for (const a of ["lesen", "etappe", "abschliessen", "kapital", "itin", "kontonummer", "akte.zip"]) {
  ok(R.globalOfficeZugriff(leitung, ZUST, a).erlaubt && R.globalOfficeZugriff(zust, ZUST, a).erlaubt, `Leitung und zuständige Person: „${a}“ erlaubt`);
}
for (const a of ["lesen", "stationen", "station", "gruendung", "gruendung bestellt", "gruendung haken", "dokument", "dokument lesen", "dokument entfernen", "scan", "frist", "frist ändern", "frist löschen", "notiz", "gesellschaft", "naechster-schritt"]) {
  ok(R.globalOfficeZugriff(bo, ZUST, a).erlaubt, `Back Office: „${a}“ erlaubt`);
}
for (const a of ["etappe", "abschliessen", "kapital", "kapital entfernen", "stichtag", "zugang-senden", "itin", "kontonummer", "akte.zip", "vertrag.pdf", "rechnung.pdf", "telefon", "neue-route-unbekannt"]) {
  const u = R.globalOfficeZugriff(bo, ZUST, a);
  ok(!u.erlaubt && u.grund === "backoffice", `Back Office: „${a}“ gesperrt (Erlaubnisliste)`);
}
// Nachbesserung (Gegenprüfung): Vorgabe ZU — ohne Aktionsnamen öffnet eine Route für das Back Office nichts.
ok(!R.globalOfficeZugriff(bo, ZUST).erlaubt && !R.globalBackofficeDarf(undefined) && !R.globalBackofficeDarf(""), "ohne Aktion: für das Back Office zu (nicht „lesen“)");
ok(R.globalOfficeZugriff(leitung, ZUST).erlaubt && R.globalOfficeZugriff(zust, ZUST).erlaubt, "ohne Aktion: Leitung und zuständige Person unverändert");
ok(!(R.BACKOFFICE_AKTIONEN as readonly string[]).includes("telefon"), "„telefon“ (private Kontaktnummer, Anrufzuordnung) gehört nicht zum Back Office");
// Stationen je Station
for (const k of B.BACKOFFICE_STATIONEN) ok(R.globalBackofficeDarfStation(k), `Back Office darf Station „${k}“ schreiben`);
for (const k of ["operating_agreement", "duns"]) ok(R.globalBackofficeDarfStation(k), `Back Office darf Station „${k}“ schreiben`);
for (const k of ["konto", "itin", "karte_1", "kartenleiter", "kreditrahmen", "", "quatsch"]) ok(!R.globalBackofficeDarfStation(k), `Back Office darf Station „${k || "(leer)"}“ NICHT schreiben`);
// Beschränkte Sicht: kein Kunden-Token, kein Vertrag/keine Rechnung, keine Beträge
const sicht = R.officeSichtBeschraenken({
  ref: "R1", kundenLink: "/global/mein-auftrag/R1?t=x", vertragUrl: "/v.pdf", rechnungUrl: "/r.pdf", betragCents: 249900,
  verwendungszweck: "VZ", rechnungsnummer: "RN", jahresbetreuungPreisCents: 50000,
  zahlung: { status: "offen", zahlungsseite: "/zahlung/VZ", teilBezahltCents: 100, offenCents: 200 },
  angebot: { ref: "A1", teile: [{ nr: 1, titel: "Teil", betragCents: 100000, rechnungsnummer: "RN1", stand: "offen" }] },
  firma: { name: "Probe" },
});
ok(!("kundenLink" in sicht) && sicht.vertragUrl === null && sicht.rechnungUrl === null, "beschränkte Sicht: kein Kundenlink, kein Vertrag, keine Rechnung", sicht);
ok(!/249900|VZ|RN|50000|100000|zahlungsseite|teilBezahlt|offenCents/.test(JSON.stringify(sicht)), "beschränkte Sicht: keine Beträge, kein Verwendungszweck, keine Rechnungsnummer", sicht);
gleich([sicht.zahlung, sicht.angebot.teile[0].titel, sicht.firma.name, sicht.rechte?.eingeschraenkt], [{ status: "offen" }, "Teil", "Probe", true], "beschränkte Sicht: Rest bleibt, rechte.eingeschraenkt = true");
ok(R.globalOfficeZugriff({ ...bo, agentId: ZUST }, ZUST, "etappe").erlaubt, "Back Office, das selbst zuständig ist, darf alles in der eigenen Akte");
ok(!R.globalOfficeZugriff(fremd, ZUST, "lesen").erlaubt && !R.globalOfficeZugriff(ansichtFremd, ZUST, "lesen").erlaubt, "fremd (auch in der Ansicht): kein Zugriff");
ok(R.globalOfficeZugriff(ansichtBo, ZUST, "lesen").erlaubt && !R.globalOfficeZugriff(ansichtBo, ZUST, "etappe").erlaubt, "Ansicht eines Back-Office-Kontos: sieht, was das Back Office sieht");
ok(!R.globalOfficeZugriff({ agentId: null, rolle: "agent", backoffice: true }, ZUST, "lesen").erlaubt, "ohne angemeldeten Mitarbeiter nie");
const raum = (w: Parameters<typeof R.globalOfficeRaumZugriff>[0], f = false, e = false) => R.globalOfficeRaumZugriff(w, { fuehrtAuftraege: f, istEingestellt: e });
gleich(raum(bo), { erlaubt: true, alle: true, grund: "backoffice" }, "Raum „Global“: Back Office sieht alle Aufträge");
gleich(raum(fremd), { erlaubt: false, alle: false, grund: null }, "Raum „Global“: fremd ohne Auftrag → nein (unverändert)");
gleich([R.globalBackofficeSeite(leitung), R.globalBackofficeSeite(admin), R.globalBackofficeSeite({ agentId: 6, rolle: "agent", chef: true }), R.globalBackofficeSeite(bo), R.globalBackofficeSeite(zust), R.globalBackofficeSeite(fremd), R.globalBackofficeSeite({ agentId: 0, rolle: "vertriebsleiter" })],
  [true, true, true, true, false, false, false], "Seite (A): Leitung, Chef und Back Office — sonst nicht");
const ang = (w: Parameters<typeof R.globalAngeboteZugriff>[0], f = false, e = false) => R.globalAngeboteZugriff(w, { fuehrtAuftraege: f, istEingestellt: e });
gleich([ang(leitung), ang(fremd, true), ang(fremd, false, true), ang(bo), ang(fremd), ang({ agentId: null, rolle: "vertriebsleiter" })],
  [true, false, true, false, false, false], "Liste (B): Leitung und eingestellte Global-Person — „führt einen Auftrag“ und Back Office allein nicht");

// ── C ───────────────────────────────────────────────────────────────────────
console.log("\n── C  „Wartet auf mich“");
const alleErledigt = ["name", "articles", "eingetragen", "agent", "adresse", "ein"].map((k) => ({ k, s: "erledigt" }));
ok(B.wartetAufMich({ meineAufgaben: 0, stand: [] }), "nichts angelegt → Stationen gelten als offen → wartet");
ok(!B.wartetAufMich({ meineAufgaben: 0, stand: alleErledigt }), "alle Back-Office-Stationen erledigt → wartet nicht");
ok(B.wartetAufMich({ meineAufgaben: 1, stand: alleErledigt }), "eigene offene Aufgabe → wartet");
ok(!B.wartetAufMich({ meineAufgaben: 0, stand: alleErledigt.map((x) => x.k === "eingetragen" ? { ...x, s: "beantragt" } : x) }), "„beantragt“ wartet auf die Behörde, nicht auf mich");
ok(B.wartetAufMich({ meineAufgaben: 0, stand: alleErledigt.map((x) => x.k === "adresse" ? { ...x, s: "in_arbeit" } : x) }), "US-Adresse/Telefon in Arbeit → wartet");
ok(!B.wartetAufMich({ meineAufgaben: 0, stand: alleErledigt.map((x) => x.k === "ein" ? { ...x, s: "entfaellt" } : x) }), "„entfällt“ wartet nicht");
ok(!B.backofficeOffen(alleErledigt).includes("vorgesellschaft"), "Löschung einer früheren Gesellschaft nie angelegt → zählt nicht");
ok(B.backofficeOffen([...alleErledigt, { k: "vorgesellschaft", s: "offen" }]).includes("vorgesellschaft"), "angelegt und offen → zählt");
ok(!B.backofficeOffen([...alleErledigt, { k: "konto", s: "offen" }, { k: "karte_1", s: "offen" }]).length, "Konto und Karten gehören (noch) nicht zum Back Office");
// Nachbesserung: Eintragung und EIN warten auf Bundesstaat/IRS — erst nach der üblichen Zeit „nachhalten“.
const nachGruendung = (articlesAm: string, extra: { k: string; s: string; d?: string | null }[] = []) => [
  ...["name", "agent", "adresse"].map((k) => ({ k, s: "erledigt" })), { k: "articles", s: "erledigt", d: articlesAm }, ...extra,
];
ok(!B.wartetAufMich({ meineAufgaben: 0, stand: nachGruendung("2026-12-01"), heute: "2026-12-08" }), "eingetragen/ein offen, Gründung vor 7 Tagen erledigt → wartet NICHT (Bundesstaat ist dran)");
gleich(B.backofficeOffen(nachGruendung("2026-11-01"), { heute: "2026-12-08" }), ["eingetragen"], "Gründung vor über 14 Tagen erledigt → „eingetragen“ nachhalten");
gleich(B.backofficeNachhalten(["eingetragen"], nachGruendung("2026-11-01")), ["eingetragen"], "… und als „nachhalten“ markiert");
ok(!B.backofficeOffen(nachGruendung("2026-11-01")).length, "ohne heute zählt keine Frist");
const eingetragenAm = (d: string) => nachGruendung("2026-08-01", [{ k: "eingetragen", s: "erledigt", d }]);
ok(!B.backofficeOffen(eingetragenAm("2026-10-01"), { heute: "2026-12-08" }).includes("ein"), "EIN: Eintragung vor 9 Wochen → noch nicht nachhalten");
ok(B.backofficeOffen(eingetragenAm("2026-08-15"), { heute: "2026-12-08" }).includes("ein"), "EIN: Eintragung vor über 13 Wochen → nachhalten");
ok(B.backofficeOffen(nachGruendung("2026-12-01", [{ k: "ein", s: "in_arbeit" }]), { heute: "2026-12-08" }).includes("ein"), "„in Arbeit“ zählt immer (jemand hat es in der Hand)");
// Übernahme: nichts gründen
gleich(B.backofficeOffen([], { heute: "2026-12-08", bestand: true }), ["adresse"], "Übernahme: Name/Gründung/Eintragung/Agent zählen nicht, US-Adresse schon");
ok(B.backofficeOffen([{ k: "agent", s: "in_arbeit" }], { bestand: true }).includes("agent"), "Übernahme: Agent-Wechsel „in Arbeit“ zählt");
// Start wartet (Widerrufsfrist): Stationen zählen nicht, eigene Aufgaben schon
ok(!B.wartetAufMich({ meineAufgaben: 0, stand: [], startWartet: true }) && B.wartetAufMich({ meineAufgaben: 1, stand: [], startWartet: true }), "Start wartet: nur eigene Aufgaben zählen");
// Als Nächstes überspringt die ITIN (nur mit US-Steuergrund), solange sie offen steht
const voll = [{ schluessel: "operating_agreement", status: "erledigt" }, { schluessel: "itin", status: "offen" }, { schluessel: "konto", status: "offen" }];
gleich(B.ohneNieAlsNaechstes(voll).map((x) => x.schluessel), ["operating_agreement", "konto"], "„Als Nächstes“ ohne offene ITIN — wie das Kundenportal");
gleich(B.ohneNieAlsNaechstes([{ schluessel: "itin", status: "in_arbeit" }]).length, 1, "ITIN in Arbeit bleibt sichtbar");
// Gründung fällig? (Wächter, Knopf, Reiter)
const G = await import("../shared/fiaon-global-gruendung-auftrag");
const lage = { status: "bezahlt", bezahltAm: "2026-12-01", storniertAm: null, abgeschlossenAm: null, istTest: false, bestand: false, stationStatus: null };
ok(G.gruendungFaellig(lage) && !G.gruendungFaellig({ ...lage, startWartet: true }), "gruendungFaellig: in der Widerrufsfrist (startWartet) nie");
ok(!G.gruendungFaellig({ ...lage, bestand: true }), "gruendungFaellig: bei Übernahme nie");

// ── D ───────────────────────────────────────────────────────────────────────
console.log("\n── D  Kontakt eines Angebots ohne sensible Daten");
const privat = {
  vorname: "Erika", nachname: "Muster", email: "Erika@Beispiel.test", telefon: "+49 151 0000000",
  geburtsdatum: "1980-01-01", strasse: "Probeweg 1", plz: "99999", ort: "Probestadt", anschrift: { strasse: "Probeweg 1" },
  ausweise: [{ art: "pass", nummer: "X0000000" }], steuerId: "00000000000",
};
const k1 = B.angebotKontakt(privat);
gleich(Object.keys(k1).sort(), ["email", "firma", "name", "telefon"], "nur Name, Firma, E-Mail, Telefon");
gleich(k1, { name: "Erika Muster", firma: null, email: "erika@beispiel.test", telefon: "+49 151 0000000" }, "Werte richtig, E-Mail klein");
const roh = JSON.stringify(k1);
ok(!/1980|Probeweg|99999|Probestadt|X0000000|pass|steuer/i.test(roh), "kein Geburtsdatum, keine Anschrift, keine Ausweise, keine Steuer-ID im Ergebnis", roh);
const firma = { email: "info@firma.test", telefon: "030 0000000", firma: { name: "Probe GmbH", marke: "Probe" }, vertretung: { anrede: "Herr", vorname: "Max", nachname: "Probe" } };
gleich(B.angebotKontakt(JSON.stringify(JSON.stringify(firma))), { name: "Max Probe", firma: "Probe GmbH", email: "info@firma.test", telefon: "030 0000000" }, "Firmen-/Kapitalangebot, doppelt verpackt");
gleich(B.angebotKontakt({ email: "kaputt", telefon: "12" }), { name: "—", firma: null, email: null, telefon: null }, "ungültige E-Mail/Nummer → null");
gleich([B.telefonSchluessel("+49 151 23456789"), B.telefonSchluessel("12345")], ["123456789", null], "Telefon-Schlüssel = letzte 9 Ziffern, unter 7 Ziffern keiner");

// ── E ───────────────────────────────────────────────────────────────────────
console.log("\n── E  Ergebnis → Cockpit, Kartenzuordnung, Chef-Verlauf");
gleich(B.KONTAKT_ERGEBNISSE, ["erreicht", "nicht_erreicht", "rueckruf", "sonstiges"], "vier Ergebnisse");
gleich(B.cockpitErgebnisAus("erreicht"), { weg: "anruf", ergebnis: "erreicht_interesse", mitRueckruf: false }, "erreicht → Anruf erreicht_interesse");
gleich(B.cockpitErgebnisAus("nicht_erreicht"), { weg: "anruf", ergebnis: "nicht_erreicht", mitRueckruf: false }, "nicht erreicht → Anruf nicht_erreicht");
gleich(B.cockpitErgebnisAus("rueckruf"), { weg: "anruf", ergebnis: "erreicht_interesse", mitRueckruf: true }, "Rückruf → erreicht_interesse mit Tag/Zeit");
gleich(B.cockpitErgebnisAus("sonstiges"), { weg: "notiz" }, "sonstiges → Notiz an der Karte");
const firmen = datei("server/routes/fiaon-firmen.ts");
const ergebnisSet = /const ERGEBNISSE = new Set\(\[([\s\S]*?)\]\)/.exec(firmen)?.[1] ?? "";
ok(/"erreicht_interesse"/.test(ergebnisSet) && /"nicht_erreicht"/.test(ergebnisSet), "beide Cockpit-Ergebnisse gibt es im Cockpit (ERGEBNISSE)");
const { RUECKRUF_ERGEBNISSE } = await import("../shared/fiaon-lead-takt");
ok((RUECKRUF_ERGEBNISSE as readonly string[]).includes("erreicht_interesse"), "erreicht_interesse nimmt einen Rückruf mit (RUECKRUF_ERGEBNISSE)");
gleich(B.kontaktErgebnisLesen("quatsch"), null, "unbekanntes Ergebnis → null");
const karten = [
  { id: 11, personId: 5, email: "a@x.test", telefon: "0151 11111111", updatedAt: "2026-12-01T10:00:00Z" },
  { id: 12, personId: null, email: "b@x.test", telefon: "0151 22222222", updatedAt: "2026-12-07T10:00:00Z" },
  { id: 13, personId: null, email: "B@x.test", telefon: null, updatedAt: "2026-12-08T09:00:00Z" },
  { id: 14, personId: null, email: null, telefon: "+49 151 33333333", updatedAt: "2026-12-02T10:00:00Z" },
];
gleich(B.karteZuordnen({ personId: 5, email: "b@x.test" }, karten), { firmaId: 11, ueber: "person" }, "Person geht vor E-Mail");
gleich(B.karteZuordnen({ personId: 99, email: "b@x.test" }, karten), { firmaId: 13, ueber: "email" }, "E-Mail (Groß/klein egal), bei mehreren die neueste Karte");
gleich(B.karteZuordnen({ email: "c@x.test", telefon: "0049151 3333 3333" }, karten), { firmaId: 14, ueber: "telefon" }, "sonst letzte 9 Ziffern der Nummer");
gleich(B.karteZuordnen({ email: "c@x.test", telefon: "12" }, karten), null, "nichts passt → keine Karte");
gleich([B.cockpitLink({ firmaId: 14 }), B.cockpitLink({ firmaId: null }), B.cockpitLink({})], ["/agent/firmen?firma=14", null, null], "Link nur mit Karte (der Personen-Link lief ins Leere)");
// Chef-Verlauf: „was“ trägt Notiz und Rückruf in Worten
gleich(B.kontaktWas("sonstiges", "will erst mit dem Steuerberater sprechen", null), "Kontakt: Sonstiges – will erst mit dem Steuerberater sprechen", "Chef-Verlauf: Notiz in „was“");
ok(B.kontaktWas("erreicht", "x".repeat(300), null).length < 170, "Notiz gekürzt (140 Zeichen)");
gleich(B.kontaktWas("rueckruf", "", "Rückruf vereinbart: Mo., 14.12.2026, 10:00 Uhr"), "Kontakt: Rückruf vereinbart: Mo., 14.12.2026, 10:00 Uhr", "Rückruf in Worten, nicht roh");
gleich([B.rueckrufLage("2026-12-07 10:00", "2026-12-08"), B.rueckrufLage("2026-12-08", "2026-12-08"), B.rueckrufLage("2026-12-09", "2026-12-08"), B.rueckrufLage(null, "2026-12-08")], ["ueberfaellig", "heute", null, null], "Rückruf-Lage");
const reihe = B.angeboteSortieren([
  { id: 1, abgelaufen: true, gueltigBis: "2026-10-01", rueckruf: null }, { id: 2, abgelaufen: true, gueltigBis: "2026-11-30", rueckruf: null },
  { id: 3, abgelaufen: false, gueltigBis: "2026-12-30", rueckruf: null }, { id: 4, abgelaufen: false, gueltigBis: "2026-12-10", rueckruf: null },
  { id: 5, abgelaufen: true, gueltigBis: "2026-09-01", rueckruf: "heute" }, { id: 6, abgelaufen: false, gueltigBis: "2026-12-31", rueckruf: "ueberfaellig" },
]).map((z) => z.id);
gleich(reihe, [6, 5, 4, 3, 2, 1], "Liste (B): fällige Rückrufe, dann gültige (bald ablaufend zuerst), abgelaufene zuletzt (jüngste zuerst)");
const verlauf = [...Array.from({ length: 14 }, (_, i) => ({ was: `v${i}` })), ...Array.from({ length: 6 }, (_, i) => ({ was: `k${i}`, art: "kontakt" })), { was: "v14" }];
const chef = B.verlaufFuerChef(verlauf);
ok(chef.filter((v: any) => v.art !== "kontakt").length === 12 && chef.filter((v: any) => v.art === "kontakt").length === 4, "Chef-Verlauf: 12 Vertragsereignisse + höchstens 4 Kontakte", chef);
ok(chef[chef.length - 1].was === "v14" && chef.some((v: any) => v.was === "v3") && !chef.some((v: any) => v.was === "v2"), "Kontakte verdrängen keine Vertragsereignisse, Reihenfolge bleibt");

// ── F ───────────────────────────────────────────────────────────────────────
console.log("\n── F  Quelltext");
const route = datei("server/routes/fiaon-global-bereich.ts");
for (const pfad of ["/agent/global/backoffice", "/agent/global/angebote", "/agent/global/angebote/:id/kontakt"]) {
  ok(new RegExp(`router\\.(get|post)\\("${pfad.replace(/[/:]/g, (c) => `\\${c}`)}", requireAgent,`).test(route), `${pfad} hängt hinter requireAgent`);
}
ok(/globalBackofficeSeite\(person\)/.test(route), "Seite (A) fragt globalBackofficeSeite");
ok(/async function angeboteDarf[\s\S]{0,300}globalAngeboteZugriff/.test(route), "Liste (B) fragt globalAngeboteZugriff (ohne Back Office)");
ok(/angebote\/:id\/kontakt[\s\S]{0,400}req\.agent\?\.ansicht\)[\s\S]{0,40}403/.test(route), "Ergebnis speichern: in der Ansicht gesperrt");
ok(!/await office\(req, res, (true|false)\)/.test(route), "jeder office()-Aufruf nennt seine Aktion");
ok(/globalOfficeZugriff\(person, zustaendig \?\? null, aktion\)/.test(route), "die Wand reicht die Aktion an globalOfficeZugriff");
ok(/backoffice: await istBackoffice\(req\.agent\?\.id\)/.test(route), "wer(): Back Office aus der Einstellung, auch in der Ansicht");
ok(/const siehtAlle = !!globalOfficeAktenAlle\(person\)/.test(route), "Liste „Global“: Back Office sieht alle Aufträge");
ok(/const gruendung = !urteil\.erlaubt && globalBackofficeDarf\(aktion\)/.test(route), "Gründungs-Weg (E-520) nur für die Erlaubnisliste");
ok(/auftrag: z\.beschraenkt \? officeSichtBeschraenken\(auftrag\)/.test(route), "Akte: beschränkte Sicht ohne Kundenlink/Beträge (Back Office, Gründungs-Weg)");
ok(/beschraenkt: grund === "backoffice" \|\| grund === "gruendung"/.test(route), "beschränkt = Back Office oder Gründungs-Weg");
ok(/z\.beschraenkt && !globalBackofficeDarfStation\(req\.body\?\.schluessel\)/.test(route), "Station speichern: in fremden Akten nur die Liste");
ok(/z\.beschraenkt\s*\? \{ ok: true, \.\.\.stationenSichtBeschraenken\(sicht/.test(route) && /kapital: \[\],\s*nurStationen: \[\.\.\.BACKOFFICE_STATIONEN_SCHREIBEN\]/.test(datei("server/lib/fiaon-global-bereich-regeln.ts")), "Stationen lesen: beschränkt ohne Kapital, mit nurStationen (stationenSichtBeschraenken)");
ok(/if \(!globalOfficeSiehtAlle\(person\)\)[\s\S]{0,300}ohneBetrag: true/.test(route), "Liste „Global“: fremde Aufträge ohne Betrag (außer Leitung)");
const akte = datei("client/src/pages/agent/global-akte.tsx");
ok(/akte\.eingeschraenkt \? REITER\.filter\(\(\[k\]\) => k !== "unterschriften"\)/.test(akte) && /!akte\.eingeschraenkt && <a className="pi-knopf still" href=\{`\/api\/fiaon\/agent\/global\/auftraege\/\$\{encodeURIComponent\(akte\.ref\)\}\/akte\.zip`\}/.test(akte), "Akte blendet ZIP und Reiter „Unterschriften“ in der beschränkten Sicht aus");
const gst = datei("client/src/components/global/GlobalStationen.tsx");
ok(/nurStationen\?: string\[\] \| null/.test(gst) && /gesperrt=\{!!daten\.nurStationen/.test(gst), "Stationen-Editor: gesperrte Stationen nur lesen");
const gru = datei("server/lib/fiaon-global-gruendung-auftrag.ts");
ok(/if \(l\.startAb\) continue;/.test(gru), "Gründungs-Wächter: in der Widerrufsfrist nichts anlegen, nichts schließen");
ok(/lage\.bestand && String\(z\.station_status/.test(gru) && /if \(lage\.startAb\) return \{ ok: false, status: 409/.test(gru), "Bestellnummer: bei Übernahme und vor dem Start abgewiesen");
const unterschrift = datei("server/routes/fiaon-global-unterschrift.ts");
ok(!/backoffice/.test(unterschrift), "Unterschriften-Routen bleiben bei zuständiger Person und Leitung (kein Back Office)");
const lib = datei("server/lib/fiaon-global-backoffice.ts");
ok(/FROM fiaon_settings WHERE key = \$\{BACKOFFICE_SETTING\}/.test(lib), "Einstellung wird aus fiaon_settings gelesen");
ok(/MERKER_MS = 60_000/.test(lib), "Einstellung 60 s gemerkt");
const zeile = /export interface BackofficeZeile \{([\s\S]*?)\n\}/.exec(lib)?.[1] ?? "";
ok(zeile && !/betrag|cents|email|telefon|amount/i.test(zeile), "Liste (A): keine Beträge, keine E-Mail, kein Telefon", zeile);
// E-579 (17.12.2026): Die Liste nimmt „eingereicht“ (unterschrieben, Justin entscheidet) mit; der Schreibweg (nurId) bleibt bei „offen“.
ok(/a\.status = ANY\(\$\{stati\}\) AND a\.auftrag_ref IS NULL AND a\.fassung NOT LIKE 'IA-KOOP%'/.test(lib) && /const stati = nurId == null \? \["offen", "eingereicht"\] : \["offen"\];/.test(lib)
  && /g\.angebot_id = a\.id/.test(lib), "Liste (B): offen + eingereicht (Schreibweg nur offen), ohne Akte, ohne Kooperation");
ok(/firmaAnrufSpeichern\(karte\.firmaId/.test(lib) && /firmaNotizSpeichern\(karte\.firmaId/.test(lib), "Ergebnis nimmt den Weg der Cockpit-Karte");
ok(/RETURNING id/.test(lib) && !/verlaufAngebot\(/.test(lib), "Verlauf mit RETURNING (nicht die stille verlaufAngebot)");
const kontaktUpdate = /UPDATE fiaon_global_angebote\s+SET verlauf[\s\S]*?RETURNING id/.exec(lib)?.[0] ?? "";
ok(kontaktUpdate && !/updated_at/.test(kontaktUpdate), "Kontakt-Ergebnis fasst updated_at NICHT an (optimistische Sperre der Kunden-Annahme)", kontaktUpdate);
ok(/if \(!rueckrufAnKarte && rueckruf\)[\s\S]{0,500}auftragFuerKunden\(/.test(lib) && /schluessel: `global-angebot-rueckruf:\$\{id\}:\$\{rueckruf\.tag\}`/.test(lib), "Rückruf ohne Karte (oder an einer Karte nur mit Notiz) → Aufgabe (fällig am Rückruf-Tag, ein Schlüssel je Angebot und Tag)");
ok(/naechsteStation\(ohneNieAlsNaechstes\(voll\)\)/.test(lib) && /gruendungFaellig\(\{/.test(lib), "Liste (A): „Als Nächstes“ ohne ITIN, Gründungs-Knopf nach gruendungFaellig");
ok(/if \(!erg\.ok\) \{\s*await eintragZurueck\(\);\s*return \{ ok: false, status: erg\.status/.test(lib), "scheitert die Karte (Pflicht-Notiz), wird der Eintrag am Angebot wieder herausgenommen — es bleibt nichts gespeichert");
ok(/export async function firmaAnrufSpeichern/.test(firmen) && /router\.post\("\/agent\/firmen\/:id\/anruf", requireAgent[\s\S]{0,200}firmaAnrufSpeichern\(/.test(firmen), "Cockpit-Route ist eine dünne Hülle um firmaAnrufSpeichern");
ok(/export async function firmaNotizSpeichern/.test(firmen) && /router\.post\("\/agent\/firmen\/:id\/notiz", requireAgent[\s\S]{0,200}firmaNotizSpeichern\(/.test(firmen), "Notiz-Route ist eine dünne Hülle um firmaNotizSpeichern");
ok(/INSERT INTO fiaon_firmen_log \(firma_id, agent_id, agent_name, art, ergebnis, notiz\)\s*VALUES \(\$\{id\}, \$\{agent\.id\}, \$\{agent\.name\}, 'anruf'/.test(firmen), "der Anruf zählt als art='anruf'");
const app = datei("client/src/App.tsx");
const iBo = app.indexOf('path="/agent/backoffice"'), iAng = app.indexOf('path="/agent/global-angebote"'), iRef = app.indexOf('path="/agent/global/:ref"');
ok(iBo > 0 && iAng > 0 && iBo < iRef && iAng < iRef, "Client-Routen stehen vor /agent/global/:ref");
const shell = datei("client/src/pages/agent/OfficeShell.tsx");
ok(/nurMitZugriff\?: "global" \| "backoffice"/.test(shell) && /href: "\/agent\/backoffice"[^\n]*nurMitZugriff: "backoffice"/.test(shell), "Leiste: Raum „Back Office“ nur mit Zugriff");
ok(/fetch\("\/api\/fiaon\/agent\/global\/backoffice"/.test(shell) && /r\.nurMitZugriff !== "backoffice" \|\| backofficeZugriff/.test(shell), "Leiste fragt GET /agent/global/backoffice");
const zugriff = datei("client/src/pages/agent/global-zugriff.ts");
ok(!/^import /m.test(zugriff) && /fiaon_backoffice_zugriff/.test(zugriff), "Merker mit eigenem Schlüssel, Datei ohne Importe");
const rg = datei("client/src/pages/agent/rundgaenge.ts");
ok(/backoffice:\s+\{ titel: "Back Office", schritte: RUNDGANG_BACKOFFICE \}/.test(rg) && /globalAngebote: \{ titel: "Offene Angebote", schritte: RUNDGANG_GLOBAL_ANGEBOTE \}/.test(rg), "Rundgänge eingetragen");
const neuigkeit = /id: "2026-12-08-e554-[\s\S]*?\n  \},/.exec(datei("client/src/pages/agent/updates-data.ts"))?.[0] ?? "";
ok(neuigkeit.length > 100, "Neuigkeit E-554 eingetragen");
ok(!/important: true/.test(neuigkeit) && !/Back Office/.test(neuigkeit), "Neuigkeit: nicht „wichtig“, kündigt den Raum „Back Office“ noch nicht an (erst mit dem Plattform-Lauf)");
ok(/verlaufFuerChef\(json<any\[\]>\(z\.verlauf, \[\]\), 15, 4\)/.test(datei("server/lib/fiaon-global-angebot-firma.ts")), "Firmen-Angebote: Chef-Verlauf ohne Verdrängung (15 + 4)");
ok(!/a\.status === "eingereicht" \? `\/chef\/s\/global-auftraege/.test(datei("client/src/components/admin/ChefGlobal.tsx")), "Global-Mandate: jeder Angebots-Link springt zum Angebot");
ok(/E-554/.test(datei("CHANGELOG.md")), "CHANGELOG-Eintrag E-554");

// ── G ───────────────────────────────────────────────────────────────────────
console.log("\n── G  Wortregel und keine Kennungen");
const neu = [
  "shared/fiaon-global-backoffice.ts", "server/lib/fiaon-global-backoffice.ts", "client/src/pages/agent/backoffice.tsx",
  "client/src/pages/agent/global-angebote.tsx", "client/src/styles/office-backoffice.css", "scripts/pruef-e554-cockpit.ts",
];
// Die Prüfmuster stehen zusammengesetzt, damit diese Datei sich selbst nicht trifft.
const partner = new RegExp(["north", "west"].join(""), "i");
// Echte Namen stehen NIE in diesem öffentlichen Repo — auch nicht zerstückelt. Die Sperrwörter kommen aus einer lokalen,
// nicht eingecheckten Datei (ein Wort je Zeile, # = Kommentar): Pfad aus PRUEF_SPERRWOERTER, sonst ~/.fiaon-pruef-sperrwoerter.
// Fehlt sie, wird nur dieser eine Schritt übersprungen (und gesagt).
const sperrDatei = process.env.PRUEF_SPERRWOERTER || resolve(process.env.HOME || ".", ".fiaon-pruef-sperrwoerter");
const sperrWoerter = (() => {
  try { return readFileSync(sperrDatei, "utf8").split(/\r?\n/).map((z) => z.trim()).filter((z) => z && !z.startsWith("#")); } catch { return [] as string[]; }
})();
const namen = sperrWoerter.length ? new RegExp(sperrWoerter.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")) : null;
if (!namen) console.log("  ÜBERSPRUNGEN  Namens-Prüfung: keine lokale Sperrwort-Datei gefunden.");
for (const p of neu) {
  const t = datei(p);
  ok(!partner.test(t), `${p}: kein Partnername`);
  if (namen) ok(!namen.test(t), `${p}: keine echten Namen`);
  ok(!/(agent_?id|agentId|zustaendig_agent_id)\s*(===?|=)\s*\d/i.test(t) && !/IN \(\s*\d/.test(t), `${p}: keine fest eingetragene Mitarbeiter-Nummer`);
}
for (const p of ["client/src/pages/agent/rundgaenge.ts", "client/src/pages/agent/updates-data.ts", "CHANGELOG.md"]) {
  const t = datei(p);
  const abschnitt = p.endsWith(".md") ? (/## 08\.12\.2026 — E-554[\s\S]*?(?=\n## )/.exec(t)?.[0] ?? "")
    : p.includes("updates") ? (/id: "2026-12-08-e554-[\s\S]*?\n  \},/.exec(t)?.[0] ?? "")
    : (/RUNDGANG_BACKOFFICE: RundgangSchritt\[\] = \[[\s\S]*?RUNDGANG_GLOBAL_ANGEBOTE: RundgangSchritt\[\] = \[[\s\S]*?\n\];/.exec(t)?.[0] ?? "");
  ok(abschnitt.length > 100 && !partner.test(abschnitt) && !(namen && namen.test(abschnitt)), `${p}: E-554-Abschnitt ohne Partnernamen${namen ? " und echte Namen" : ""}`);
}

// ── H ───────────────────────────────────────────────────────────────────────
console.log("\n── H  Nachbesserung 2 (Sicherheitsprüfung 08.12.) — je Fund ein Fall");
const S = await import("../shared/fiaon-global-stationen");
const BER = await import("../shared/fiaon-global-bereich");
const regeln = datei("server/lib/fiaon-global-bereich-regeln.ts");
const libBereich = datei("server/lib/fiaon-global-bereich.ts");
const handler = (pfad: string, methode = "(get|post|delete)") => {
  const m = new RegExp(`router\\.${methode}\\("${pfad.replace(/[/:.]/g, (c) => `\\${c}`)}"[\\s\\S]*?\\n(router\\.|// ──|tageslauf)`).exec(route);
  return m?.[0] ?? "";
};

// Fund 1: Dokumentarten der gesperrten Stationen
const gesperrteStationen = ["konto", "itin", "karte_1", "kartenleiter", "kreditrahmen"];
for (const st of gesperrteStationen) ok(!R.globalBackofficeDarfStation(st), `F1 Station „${st}“ ist fürs Back Office gesperrt (Voraussetzung)`);
const stationsArten = gesperrteStationen.map((st) => S.GLOBAL_STATION_DOKUMENT[st]).filter(Boolean);
gleich(stationsArten.filter((a) => R.globalBackofficeDarfDokumentArt(a)), [], "F1 jede Dokumentart einer gesperrten Station (GLOBAL_STATION_DOKUMENT) steht in der Sperrliste");
gleich((R.BACKOFFICE_DOKUMENT_GESPERRT as readonly string[]).filter((a) => !BER.globalDokumentArt(a)), [], "F1 jede gesperrte Art gibt es wirklich (GLOBAL_DOKUMENTARTEN)");
for (const a of ["bank_unterlage", "kontoauszug", "einkommensnachweis"]) ok(!R.globalBackofficeDarfDokumentArt(a), `F1 Konto/Einkommen: „${a}“ gesperrt`);
const boStationsArten = [...B.BACKOFFICE_STATIONEN, "operating_agreement"].map((st) => S.GLOBAL_STATION_DOKUMENT[st]).filter(Boolean);
ok(boStationsArten.length >= 3 && boStationsArten.every((a) => R.globalBackofficeDarfDokumentArt(a)), "F1 die Dokumente der Back-Office-Stationen bleiben offen (Gründungsurkunde, EIN-Brief, Operating Agreement)", boStationsArten);
ok(R.globalBackofficeDarfDokumentArt(S.GLOBAL_STATION_UNTERSCHRIFT.ein.art) && R.globalBackofficeDarfDokumentArt("ITIN_BESCHEID") === false, "F1 SS-4 (Art „steuer“) bleibt offen; Groß/klein trickst die Sperre nicht aus");
const dokListe = [
  { id: 1, art: "itin_bescheid", name: "ITIN.pdf" }, { id: 2, art: "bank_vertrag", name: "Konto.pdf" }, { id: 3, art: "gruendungsurkunde", name: "Articles.pdf" },
  { id: 4, art: "karten_unterlage" }, { id: 5, art: "kapital_vertrag" }, { id: 6, art: "kontoauszug" }, { id: 7, art: "einkommensnachweis" },
  { id: 8, art: "bank_unterlage" }, { id: 9, art: "ein_brief" }, { id: 10 } as any,
];
const akteB = R.officeSichtBeschraenken({ ref: "R1", dokumente: dokListe, dokumentArten: BER.globalDokumentArtenFuer("office") });
gleich(akteB.dokumente.map((d: any) => d.id), [3, 9], "F1 Akte (beschränkt): nur Dokumente erlaubter Arten — ohne Art fällt es auch weg");
ok(!akteB.dokumentArten.some((x: any) => (R.BACKOFFICE_DOKUMENT_GESPERRT as readonly string[]).includes(x.art)) && akteB.dokumentArten.some((x: any) => x.art === "gruendungsurkunde"), "F1 Akte (beschränkt): gesperrte Arten auch nicht zur Auswahl beim Hochladen");
const stB = R.stationenSichtBeschraenken({
  status: "gestartet", schritte: [{ schluessel: "ein" }], kapital: [{ institut: "Bank", betragCents: 5000000 }], dokumente: dokListe,
  gesellschaftPlus: { usTelefon: "+13075550148", ein: "12-3456789", itinMaske: "•••-••-1234", itinVorhanden: true, itinBescheidAm: "2026-11-01", kontoInstitut: "intern", kontoBank: "Bank", kontoAchRouting: "011000015", kontoNummerMaske: "•••• 1234", kontoInhaber: "MUSTER LLC" },
});
gleich([stB.dokumente.map((d: any) => d.id), stB.kapital, Object.keys(stB.gesellschaftPlus).sort(), stB.nurStationen.includes("konto")], [[3, 9], [], ["ein", "usTelefon"], false],
  "F1 Stationen-Sicht (beschränkt): Dokumente gefiltert, kein Kapital, keine Konto-/ITIN-Werte, Konto nicht schreibbar");
const hDokLesen = handler("/agent/global/auftraege/:ref/dokument/:id", "get");
ok(/z\.beschraenkt[\s\S]*globalDokumentKopf\(z\.ref, req\.params\.id\)[\s\S]*globalBackofficeDarfDokumentArt\(kopf\.art\)[\s\S]*403/.test(hDokLesen) && hDokLesen.indexOf("globalDokumentKopf") < hDokLesen.indexOf("globalDokumentLesen("), "F1 GET dokument/:id: beschränkt erst die Art lesen, gesperrt → 403, dann erst öffnen");
const hDokHoch = handler("/agent/global/auftraege/:ref/dokument", "post");
ok(/if \(z\.beschraenkt\) \{\s*if \(!globalBackofficeDarfDokumentArt\(req\.body\?\.art\)\)[\s\S]{0,200}403/.test(hDokHoch) && hDokHoch.indexOf("globalBackofficeDarfDokumentArt") < hDokHoch.indexOf("globalOfficeDokument("), "F1 POST dokument: gesperrte Art → 403 VOR dem Ablegen");
ok(/stationenSichtBeschraenken\(sicht/.test(handler("/agent/global/auftraege/:ref/stationen", "get")), "F1 GET stationen: beschränkt über stationenSichtBeschraenken");

// Fund 2: Unterschrift nur fürs SS-4
gleich(S.GLOBAL_STATION_UNTERSCHRIFT.ein.pflichtKey, R.BACKOFFICE_UNTERSCHRIFT_PFLICHT, "F2 der erlaubte Pflichtschlüssel ist genau das SS-4 an der Station EIN");
gleich([
  R.globalBackofficeDarfUnterschrift({ unterschrift: false, pflichtKey: undefined }),
  R.globalBackofficeDarfUnterschrift({ unterschrift: true, pflichtKey: "irs_ss4" }),
  R.globalBackofficeDarfUnterschrift({ unterschrift: false, pflichtKey: "irs_ss4" }),
  R.globalBackofficeDarfUnterschrift({ unterschrift: true, pflichtKey: undefined }),
  R.globalBackofficeDarfUnterschrift({ unterschrift: true, pflichtKey: "" }),
  R.globalBackofficeDarfUnterschrift({ unterschrift: false, pflichtKey: "us_operating_agreement" }),
  R.globalBackofficeDarfUnterschrift({ unterschrift: true, pflichtKey: "irs_8821" }),
  R.globalBackofficeDarfUnterschrift({ unterschrift: true, pflichtKey: "IRS_SS4" }),
], [true, true, true, false, false, false, false, false], "F2 ohne Unterschrift ja; SS-4 ja; beliebiges PDF zur Unterschrift, anderes Formular, falsche Schreibweise nein");
gleich([R.globalBackofficeDarfScan("irs_ss4"), R.globalBackofficeDarfScan("us_operating_agreement"), R.globalBackofficeDarfScan(null)], [true, false, false], "F2 Scan im Namen des Kunden: beschränkt nur SS-4");
ok(/globalBackofficeDarfUnterschrift\(\{ unterschrift: wahr\(req\.body\?\.unterschrift\), pflichtKey: req\.body\?\.pflichtKey \}\)[\s\S]{0,200}403/.test(hDokHoch) && hDokHoch.indexOf("globalBackofficeDarfUnterschrift") < hDokHoch.indexOf("globalDokumentZurUnterschrift"), "F2 POST dokument: Unterschrift/Pflichtschlüssel beschränkt geprüft, bevor abgelegt und zur Unterschrift gestellt wird");
const hScan = handler("/agent/global/auftraege/:ref/dokument/:id/scan", "post");
ok(/if \(z\.beschraenkt\) \{[\s\S]*globalBackofficeDarfScan\(kopf\.pflichtKey\)[\s\S]*403/.test(hScan) && hScan.indexOf("globalBackofficeDarfScan") < hScan.indexOf("dateiAnnehmen"), "F2 /scan: beschränkt nur SS-4 — geprüft VOR dem Körper (multer)");

// Fund 3: Kartenzuordnung trifft keine fremde Karte
const k3 = [
  { id: 21, personId: 77, email: "fremd@x.test", telefon: "0151 44444444", updatedAt: "2026-12-08T10:00:00Z" },
  { id: 22, personId: null, email: null, telefon: "+49 151 55555555", updatedAt: "2026-12-07T10:00:00Z" },
  { id: 23, personId: null, email: null, telefon: "0151 55555555", updatedAt: "2026-12-08T11:00:00Z" },
  { id: 24, personId: null, email: "andere@x.test", telefon: "0151 66666666", updatedAt: "2026-12-01T10:00:00Z" },
  { id: 25, personId: 88, email: "eigen@x.test", telefon: null, updatedAt: "2026-12-01T10:00:00Z" },
];
gleich(B.karteZuordnen({ personId: 5, email: "fremd@x.test" }, k3), null, "F3 gleiche E-Mail, aber die Karte gehört einer ANDEREN Person → keine Karte");
gleich(B.karteZuordnen({ personId: null, email: "fremd@x.test" }, k3), null, "F3 Angebot ohne Person, Karte mit Person → keine Karte über die E-Mail");
gleich(B.karteZuordnen({ personId: 5, telefon: "0151 44444444" }, k3), null, "F3 gleiche Nummer, Karte einer anderen Person → keine Karte");
gleich(B.karteZuordnen({ telefon: "0151 55555555" }, k3), null, "F3 Telefon mit ZWEI Treffern → keine Karte (vorher gewann die neueste)");
gleich(B.karteZuordnen({ email: "ich@x.test", telefon: "0151 66666666" }, k3), null, "F3 Telefon trifft genau eine Karte, die trägt aber eine andere E-Mail → keine Karte");
gleich(B.karteZuordnen({ telefon: "0151 66666666" }, k3), { firmaId: 24, ueber: "telefon" }, "F3 Telefon mit genau einem Treffer, Angebot ohne E-Mail → Karte");
gleich(B.karteZuordnen({ personId: 88, email: "x@x.test" }, k3), { firmaId: 25, ueber: "person" }, "F3 dieselbe Person bleibt der erste Weg");
ok(/if \(!rueckrufAnKarte && rueckruf\)[\s\S]{0,400}auftragFuerKunden\(/.test(lib), "F3 ohne (sichere) Karte bleibt das Ergebnis am Angebot, ein Rückruf wird Aufgabe");

// Fund 4 + 5: realistische Angebots-Blöcke (alle Felder, wie angebotSichtZurAkte/firmaSichtZurAkte/kapitalSichtZurAkte sie bauen)
const startgespraechVoll = {
  stand: "gebucht", titel: "Ihr Startgespräch", zeile: "Montag, 14.12.2026, 10:00 Uhr mit Ihrem Ansprechpartner", wie: "Wir rufen Sie an — dreißig Minuten.", satz: null,
  kalenderUrl: "https://fiaon.com/kalender/k/STORNOTOKEN123.ics", googleUrl: "https://calendar.google.com/calendar/render?action=TEMPLATE&text=FIAON",
  verschiebenUrl: "https://fiaon.com/termin/absagen/STORNOTOKEN123?anrede=sie&bereich=business",
  texte: { kalender: "In den Kalender", google: "Google Kalender", verschieben: "Verschieben" },
};
const individuell = {
  ref: "IA-2026-0001", buergin: "Bürgin Probe",
  teile: [
    { nr: 1, titel: "Teil 1 — Gründung", betragCents: 490000, stand: "bezahlt", rechnungsnummer: "RE-1", bestellRef: null },
    { nr: 2, titel: "Teil 2 — Kapital", betragCents: 990000, stand: "offen", rechnungsnummer: "RE-2", bestellRef: null, hinweis: "2.000,00 € bezahlt, offen 7.900,00 € bis 31.12.2026", rechnungUrl: "/api/x/rechnung.pdf?t=TOKEN" },
  ],
  fristBeginn: "2026-12-01", fristEnde: "2027-03-01", erstattungAusgeloest: false, teil2Bedingung: "erst nach Eintragung der Gesellschaft und dem ersten Kapital oder der ersten Karte",
  garantieZiel: "Kreditrahmen von 50.000 € und drei Business-Kreditkarten", garantieErfuelltAm: null, erstattungCents: 1480000, startgespraech: startgespraechVoll,
};
const firmaBlock = {
  art: "firma", ref: "IA-FIRMA-2026-0002", teile: [{ nr: 1, titel: "Gründung", betragCents: 350000, stand: "bezahlt", rechnungsnummer: "RE-3", bestellRef: "B-3" }],
  fristBeginn: "2026-12-01", fristEnde: "2027-06-01", buergin: "Bürgin Probe", erstattungAusgeloest: false, teil2Bedingung: "nach der ersten Runde",
  garantieZiel: "erste Runde über 250.000 $ für die US-Gesellschaft", garantieErfuelltAm: null, erstattungCents: 350000, startgespraech: startgespraechVoll,
};
const KAP = await import("../shared/fiaon-global-angebot-kapital");
const kapSicht = KAP.kapitalMeinAuftrag({
  fassung: KAP.KAPITAL_FASSUNG, angenommenAm: "2026-11-20", garantieErfuelltAm: null, erstattungAusgeloest: false,
  parameter: { preisCents: 690000, jahresCents: 120000, buergschaftCents: 300000, auszahlungCents: 500000, garantieWochen: 8, kapitalChf: 100000 } as any,
  teile: [{ nr: 1, titel: "Gründungskosten", betragCents: 690000, stand: "bezahlt", rechnungsnummer: "RE-4", bestellRef: "B-4", ereignisAm: null, bezahltAm: "2026-11-21" }],
});
const kapitalBlock = { art: "kapital", ref: "IA-KAPITAL-2026-0003", buergin: "Bürgin Probe", erstattungAusgeloest: false, garantieErfuelltAm: null, erstattungCents: 690000, startgespraech: null, ...kapSicht };
ok(/€/.test(JSON.stringify(kapSicht)) && kapSicht.summeCents > 0 && kapSicht.jahresZeile.length > 0, "F5 Prüfobjekt Kapital ist echt (kapitalMeinAuftrag liefert Summe, Euro-Texte, Jahres-Zeile)");
for (const [name, block] of [["Individualangebot", individuell], ["Firmen-Angebot", firmaBlock], ["Kapital-Angebot", kapitalBlock]] as const) {
  const sichtH = R.officeSichtBeschraenken({ ref: "R1", angebot: block });
  const j = JSON.stringify(sichtH.angebot);
  ok(!/€|\$|Cents|summe|jahresZeile|garantieSatz|garantieZiel|hinweis|rechnungsnummer|RE-\d|teil2Bedingung|seiteHinweis/i.test(j), `F5 ${name}: keine Beträge, Euro-/Dollar-Texte, Summen, Hinweise, Garantieziele, Rechnungsnummern`, j);
  ok(!/Url|STORNOTOKEN|TOKEN|https?:|\/termin\/|\/kalender\//.test(j), `F4 ${name}: kein Kunden-Token, keine Startgespräch-Links`, j);
  gleich(Object.keys(sichtH.angebot.teile[0] ?? {}).sort(), ["nr", "stand", "titel"], `F5 ${name}: Teile nur {nr, titel, stand}`);
  ok(sichtH.angebot.ref === block.ref && sichtH.angebot.teile.length === block.teile.length, `F5 ${name}: Ref und Teile (ohne Geld) bleiben`);
}
gleich(R.officeSichtBeschraenken({ angebot: individuell }).angebot.startgespraech, { stand: "gebucht", zeile: startgespraechVoll.zeile, satz: null }, "F4 Startgespräch: nur Stand und Zeile „Tag, Uhrzeit, mit wem“");
gleich([R.officeSichtBeschraenken({ angebot: null }).angebot, R.officeSichtBeschraenken({ angebot: "kaputt" }).angebot, "angebot" in R.officeSichtBeschraenken({ ref: "R" })], [null, null, false], "F5 kein oder kaputter Angebots-Block → null bzw. fehlt");

// Fund 6: Ergebnis-Knopf — Reihenfolge und Nebenwirkungen
gleich(["termin", "antrag", "kunde", "TERMIN"].map((st) => B.cockpitWegFuerKarte("erreicht", st)), [{ weg: "notiz" }, { weg: "notiz" }, { weg: "notiz" }, { weg: "notiz" }], "F6 „erreicht“ an Termin/Antrag/Kunde → nur Notiz (kein Status zurück auf „in Arbeit“)");
gleich(B.cockpitWegFuerKarte("rueckruf", "antrag"), { weg: "notiz" }, "F6 „Rückruf“ an Antrag → nur Notiz (keine Wiedervorlage)");
gleich([B.cockpitWegFuerKarte("erreicht", "neu"), B.cockpitWegFuerKarte("rueckruf", "in_arbeit"), B.cockpitWegFuerKarte("nicht_erreicht", null)],
  [B.cockpitErgebnisAus("erreicht"), B.cockpitErgebnisAus("rueckruf"), B.cockpitErgebnisAus("nicht_erreicht")], "F6 an neuen/laufenden Karten unverändert der Anruf-Weg");
ok(lib.indexOf("UPDATE fiaon_global_angebote") > 0 && lib.indexOf("UPDATE fiaon_global_angebote") < lib.indexOf("await firmaAnrufSpeichern(karte.firmaId"), "F6 erst der Eintrag am Angebot, dann die Karte");
ok(/if \(!z\) \{[\s\S]{0,400}doppelt: true[\s\S]{0,300}status: 409/.test(lib), "F6 Angebot nicht gespeichert → die Karte wird nicht angefasst (Doppel: ok ohne zweiten Eintrag, sonst 409)");
ok(/x->>'agentId' = \$\{String\(agent\.id\)\} AND x->>'ergebnis' = \$\{e\}[\s\S]{0,200}INTERVAL '60 seconds'/.test(lib), "F6 Doppel am Angebot: gleiche Person + gleiches Ergebnis binnen 60 s — im UPDATE selbst");
ok(/fiaon_firmen_log[\s\S]{0,200}agent_id = \$\{agent\.id\} AND art = 'anruf' AND ergebnis = \$\{weg\.ergebnis\}[\s\S]{0,100}INTERVAL '60 seconds'/.test(lib), "F6 Doppel an der Karte: gleiche Person + gleiches Ergebnis binnen 60 s → kein zweiter Anruf");
ok(/catch \(err\) \{\s*await eintragZurueck\(\);\s*throw err;/.test(lib), "F6 wirft die Karte, kommt der Eintrag am Angebot ebenfalls wieder heraus");
ok(/const kartenStatus = karte \? \(kandidaten\.find/.test(lib) && /cockpitWegFuerKarte\(e, kartenStatus\)/.test(lib), "F6 der Weg an der Karte hängt am Kartenstatus");

// Fund 7: ITIN-Stand
const hGes = handler("/agent/global/auftraege/:ref/gesellschaft", "post");
ok(/const \{ itinStand: _itin, \.\.\.ohneItin \}/.test(hGes) && /z\.beschraenkt \? ohneItin : b/.test(hGes), "F7 /gesellschaft: beschränkt ohne itinStand im Körper");
ok(/if \("itinStand" in ein\)/.test(libBereich), "F7 fehlt itinStand, bleibt der gespeicherte Stand (globalGesellschaftSetzen fragt „in ein“)");

// Fund 8: Entfernen mit Grenze
gleich([
  R.globalBackofficeDarfEntfernen({ von: "fiaon", art: "post" }),
  R.globalBackofficeDarfEntfernen({ von: "kunde", art: "reisepass" }),
  R.globalBackofficeDarfEntfernen({ von: "fiaon", art: "steuer", pflichtKey: "irs_ss4" }),
  R.globalBackofficeDarfEntfernen({ von: "fiaon", art: "operating_agreement", unterschriebenAm: "2026-12-01T10:00:00Z" }),
  R.globalBackofficeDarfEntfernen({ von: "fiaon", art: "sonstiges", unterschriftVonId: 12 }),
  R.globalBackofficeDarfEntfernen({ von: "fiaon", art: "itin_bescheid" }),
  R.globalBackofficeDarfEntfernen(null),
  // Nachbesserung 3: offene Unterschrifts-Anforderung ohne Pflichtformular (Vollmacht „Unterschrift anfordern“) bleibt.
  R.globalBackofficeDarfEntfernen({ von: "fiaon", art: "vollmacht", pflichtKey: null, unterschriftGefordert: true, unterschriftVonId: null, unterschriebenAm: null }),
  R.globalBackofficeDarfEntfernen({ von: "fiaon", art: "post", unterschriftGefordert: false }),
], [true, false, false, false, false, false, false, false, true], "F8 entfernen: nur von FIAON, ohne Unterschrift/Anforderung/Fassung/Pflichtformular, keine gesperrte Art");
const hDel = handler("/agent/global/auftraege/:ref/dokument/:id", "delete");
ok(/if \(!z\.beschraenkt\) return globalDokumentEntfernen/.test(hDel) && /globalBackofficeDarfEntfernen\(kopf\)[\s\S]{0,40}status: 403/.test(hDel) && /nurBeschraenkt: \{ gesperrteArten: BACKOFFICE_DOKUMENT_GESPERRT \}/.test(hDel), "F8 DELETE: beschränkt erst prüfen, dann mit Grenzen löschen");
ok(/AND von = 'fiaon' AND pflicht_key IS NULL AND unterschrift_von_id IS NULL AND unterschrieben_am IS NULL\s*AND COALESCE\(unterschrift_gefordert, FALSE\) = FALSE\s*AND NOT \(LOWER\(art\) = ANY/.test(libBereich), "F8 dieselben Grenzen stehen im UPDATE (auch „nicht gefordert“ — zwischen Prüfen und Löschen ändert sich nichts)");
ok(/SELECT id, art, von, pflicht_key, unterschrift_gefordert, unterschrift_von_id, unterschrieben_am FROM fiaon_global_dokumente/.test(libBereich)
  && /unterschriftGefordert: d\.unterschrift_gefordert === true/.test(libBereich), "F8 der Dokument-Kopf liest unterschrift_gefordert mit");

// Fund 9: Liste (B)
gleich([ang(zust, true, false), ang({ agentId: 7, rolle: "agent" }, true, false), ang({ agentId: 7, rolle: "agent" }, false, true), ang({ agentId: 6, rolle: "agent", chef: true }), ang({ agentId: 6, rolle: "agent", adminCode: true })],
  [false, false, true, true, true], "F9 Liste (B): wer nur irgendeinen Auftrag führt, sieht sie NICHT; die eingestellte Global-Person, Chef und Verwaltung ja");
ok(/globalAngeboteZugriff\(person, \{ istEingestellt: lage\.istEingestellt \}\)/.test(route), "F9 die Route reicht nur „eingestellt“ weiter — „führt Aufträge“ zählt nicht");
ok(!/lage\.fuehrtAuftraege === true/.test(/export function globalAngeboteZugriff[\s\S]*?\n\}/.exec(regeln)?.[0] ?? "x lage.fuehrtAuftraege === true"), "F9 die Regel selbst fragt fuehrtAuftraege nicht mehr");

// ── I ───────────────────────────────────────────────────────────────────────
console.log("\n── I  Nachbesserung 3 (Nachprüfung 08.12.)");
// Fund 1: Der Prüfstand prüft auch die Commit-Botschaften, die noch nicht auf main sind — das Repo ist öffentlich.
{
  let botschaften: string | null = null;
  try { botschaften = execFileSync("git", ["log", "origin/main..HEAD", "--format=%B"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { botschaften = null; }
  if (botschaften === null) console.log("  ÜBERSPRUNGEN  Commit-Botschaften: git log origin/main..HEAD geht hier nicht.");
  else {
    ok(!partner.test(botschaften), "I1 Commit-Botschaften (origin/main..HEAD): kein Partnername");
    if (namen) ok(!namen.test(botschaften), "I1 Commit-Botschaften (origin/main..HEAD): keine echten Namen (das Wort wird nie ausgegeben)");
    else console.log("  ÜBERSPRUNGEN  Commit-Botschaften auf Namen: keine lokale Sperrwort-Datei.");
  }
}
// Fund 4: Was der Server in der beschränkten Sicht immer ablehnt, steht dort nicht als Knopf.
const stationenUi = datei("client/src/components/global/GlobalStationen.tsx");
const akteUi = datei("client/src/pages/agent/global-akte.tsx");
ok(/const scanErlaubt = \(key: unknown\) => !beschraenkt \|\| String\(key \?\? ""\) === GLOBAL_STATION_UNTERSCHRIFT\.ein\.pflichtKey/.test(stationenUi)
  && /scanErlaubt\(\(d as any\)\.pflichtKey\)\s*\? <label className="gst-scan">/.test(stationenUi), "I4a Scan im Namen des Kunden: beschränkt nur fürs SS-4 (wie globalBackofficeDarfScan)");
gleich(R.BACKOFFICE_UNTERSCHRIFT_PFLICHT, S.GLOBAL_STATION_UNTERSCHRIFT.ein.pflichtKey, "I4a Client und Server meinen dasselbe Formular");
ok((stationenUi.match(/beschraenkt=\{!!daten\.nurStationen\}/g) ?? []).length === 2, "I4a beide Dokument-Felder einer Station kennen die beschränkte Sicht");
ok(/<select value=\{f\.itinStand\} disabled=\{akte\.eingeschraenkt\}/.test(akteUi), "I4b ITIN-Auswahl in der beschränkten Sicht gesperrt (der Server streicht itinStand)");
ok(/\(!akte\.eingeschraenkt \|\| d\.von === "fiaon"\)\s*\? <button type="button" className="gl-textknopf rot"/.test(akteUi), "I4c „Löschen“ beschränkt nur an Dokumenten von FIAON");
// Fund 5: Neuigkeit sagt dasselbe wie Rundgang und Liste.
ok(/zuständige Person für FIAON Global und die Leitung/.test(neuigkeit) && !/Für das Global-Team/.test(neuigkeit), "I5 Neuigkeit: nur für die zuständige Person und die Leitung (wie die Liste)");
ok(/Termin, Antrag, Kunde/.test(neuigkeit) && /nicht sicher, bleibt das Ergebnis nur am Angebot/.test(neuigkeit), "I5 Neuigkeit: Karten-Regel wie im Rundgang (Notiz an weiteren Karten, unsicher = nur am Angebot)");

// J (08.12.2026): Die zwei Einstellungen setzt nur der Chefbüro-Weg (Whitelist mit Prüfung), nie ein Mitarbeiter-Weg.
const rueck = datei("server/routes/fiaon-chef-rueckholung.ts");
ok(/"global_gruendung_agent_id", "global_backoffice_agent_ids",\n\]\);/.test(rueck), "J1 beide Schlüssel stehen in der Whitelist des Chefbüros");
ok(/key === "global_backoffice_agent_ids"[\s\S]{0,400}ids\.length > 5/.test(rueck) && /async function echteAktiveKonten/.test(rueck), "J2 Back-Office-Liste: 1–5 aktive, echte, nicht gesperrte Konten");
ok(/is_test_account, FALSE\) = FALSE AND zugang_gesperrt_am IS NULL/.test(rueck), "J3 Testkonten und gesperrte Konten sind ausgeschlossen");
ok(/requireChef\("geschaeftsfuehrung"\)/.test(rueck), "J4 Schreiben nur mit Chefbüro-Login");

console.log(`\n${rot.length ? "ROT" : "GRÜN"}: ${gut} ok, ${rot.length} rot`);
if (rot.length) { for (const r of rot) console.log(`  · ${r}`); process.exit(1); }
