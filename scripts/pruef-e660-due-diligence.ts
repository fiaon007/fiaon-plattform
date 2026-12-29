// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: E-660 — „PRÜFUNG STARTEN, UNTERSCHREIBEN, DANN DUE DILIGENCE“ FÜR EINE BESTEHENDE GESELLSCHAFT (Justin 29.12.2026)
//
// Zwei Schalter am Kapital-Angebot der Fassung C: parameter.dueDiligence (nur mit pruefVorbehalt) und parameter.umschuldungAngebot.
// Alle Daten sind MUSTER (Repo öffentlich).
//   sh 10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-e660-due-diligence.ts        → rein, ohne Datenbank
//   Klickweg (nur lokal): PGSSLMODE=require createdb -h 127.0.0.1 -p 54329 -U fiaon -T fiaon_pruefstand fiaon_pruefstand_e660
//     DATABASE_URL=…/fiaon_pruefstand_e660 SESSION_SECRET=pruefstand npx tsx scripts/pruef-e660-due-diligence.ts --saat   → Link
//     node scripts/pruef-e660-browser.mjs <link /business/pruefung/…> <ordner> [handy|pc]
//     … scripts/pruef-e660-due-diligence.ts --nachsehen <FIAON-IA-C…>   → eingereicht, dann annehmen wie im Chefbüro
// ═══════════════════════════════════════════════════════════════════════════
const mitDb = process.argv.includes("--saat") || process.argv.includes("--nachsehen");
if (mitDb && !/@127\.0\.0\.1:54329\/fiaon_pruefstand_/.test(String(process.env.DATABASE_URL || ""))) { console.error("Nur gegen den lokalen Prüfstand!"); process.exit(2); }
process.env.CRONS = "aus"; process.env.SESSION_SECRET ||= "pruefstand"; process.env.DATABASE_URL ||= "postgresql://pruef@127.0.0.1:9/keine";
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "TWILIO_AUTH_TOKEN", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "AIRWALLEX_API_KEY", "WHATSAPP_TOKEN", "GOOGLE_SERVICE_ACCOUNT_JSON"]) delete process.env[k];
// Kein Netz — nur --nachsehen darf den eigenen lokalen Server (PORT) erreichen: die Annahme legt dort die Bestellzeile an.
const echt = globalThis.fetch; const lokal = process.argv.includes("--nachsehen") ? `http://127.0.0.1:${process.env.PORT || "5660"}/` : "";
globalThis.fetch = (async (u: any, i?: any) => (lokal && String(u?.url ?? u).startsWith(lokal) ? echt(u, i) : new Response("blockiert", { status: 599 }))) as any;

const C = await import("../shared/fiaon-global-angebot-kapital-c");
const KS = await import("../server/lib/fiaon-global-angebot-kapital-c");
let fehler = 0; let n = 0;
const ok = (b: unknown, was: string, info?: unknown) => { n++; if (!b) fehler++; console.log(`${b ? "  ok    " : "  ROT   "} ${was}${!b && info !== undefined ? `  → ${JSON.stringify(info)?.slice(0, 600)}` : ""}`); };

const KUNDE = { art: "privat", anrede: "Herr", vorname: "Max", nachname: "Muster", email: "max@muster.example", telefon: "", land: "DE", geburtsdatum: "", geburtsort: "", staatsangehoerigkeit: "", strasse: "", plz: "", ort: "", ausweise: [] };
const BUERGIN = { name: "Muster Guarantee LLC", bundesstaat: "Florida", anschrift: "1 Test Street, Miami, FL 33100, USA", registernummer: "L00000000001", vertreter: "Max Beispiel", funktion: "Manager (geschäftsführendes Mitglied)" };
const BESTAND = { name: "Muster Holding LLC", bundesstaat: "Delaware", registerNr: "10000001", eingetragenAm: "2025-10-01", registerStatus: "eingetragen", registerStand: "", daten: [{ label: "Name", wert: "Muster Holding LLC" }],
  gut: ["Seit mehr als einem Jahr eingetragen", "Zwei Bankkonten bestehen schon"], ordnung: ["das Operating Agreement in der Fassung, die Bank und Finanzierung brauchen"], erfolgBei: "buergschaft" };
const ROH = { gruendungCents: 209900, jahresCents: 69900, kursUsdJeEur: 1.0677, kursDatum: "2026-12-28", ratenfreiMonate: 6, zinsfreiMonate: 18, zinsStartBp: 150, zinsSchrittBp: 50, aufstockungAbMonat: 19,
  laufzeitMinJahre: 5, laufzeitMaxJahre: 15, laufzeitVorschlagJahre: 10, garantieWochen: 8, erstattungTage: 14, zielWochen: 4, buergschaftMonate: 36, begleitMonate: 12, zahlungszielTage: 0, bundesstaat: "Delaware",
  buerginAktiv: true, buerginMitAnnahme: true, buerginStandAm: "2026-12-18", unterschriftFrei: true, datenVomKunden: true, pruefVorbehalt: true, unternehmer: true, tonZusage: true, kostenLeise: true,
  unterlagen: [{ titel: "Gründungsurkunde", am: "2026-12-28" }], ansprechpartner: ["justin", "florentine"],
  rahmenWahl: { minUsd: 50_000, maxUsd: 750_000, schrittUsd: 10_000, gewaehltUsd: 250_000, staffel: "E-505" }, bestand: BESTAND, dueDiligence: true, umschuldungAngebot: true } as any;
const daten = (roh: any): any => ({ ref: "FIAON-IA-CMUSTE6", fassung: C.KAPITAL_C_FASSUNG, gueltigBis: "2027-01-12", kunde: KUNDE, buergin: BUERGIN, parameter: C.kapitalCNeuesAngebotParameter(roh) });
const vertrag = (d: any) => C.kapitalCRumpfHtml(d, null).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const alt = (roh: any, ...weg: string[]) => { const r = { ...roh }; for (const k of weg) delete r[k]; return r; };

if (!mitDb) {
  const d = daten(ROH); const par = d.parameter; const v = vertrag(d); const s: any = C.kapitalCSeite(d); const a: any = C.kapitalCAnnahmeTexte(d); const alles = JSON.stringify(s);
  console.log("\n── A Schalter");
  ok(par.dueDiligence === true && par.umschuldungAngebot === true, "beide Schalter gelesen");
  for (const wert of [false, "ja", 1, null]) { const p: any = daten({ ...ROH, dueDiligence: wert, umschuldungAngebot: wert }).parameter; ok(!("dueDiligence" in p) && !("umschuldungAngebot" in p), `${JSON.stringify(wert)} schaltet nicht`); }
  ok(!("dueDiligence" in daten({ ...ROH, pruefVorbehalt: false }).parameter), "ohne Prüfvorbehalt keine Due Diligence");
  const zweiter: any = C.kapitalCParameterAus({ unterschriftFrei: true }, par); ok(zweiter.dueDiligence === true && zweiter.umschuldungAngebot === true, "zweiter Skriptlauf behält beide");
  console.log("\n── B Vertrag");
  ok(/Zum Ende der zinsfreien Zeit prüft FIAON, ob eine Umschuldung für die Gesellschaft günstiger ist, und legt ihr dann ein neues Angebot vor; ob sie es annimmt, entscheidet sie allein\. Ohne Umschuldung läuft die Finanzierung zu den vorstehenden Bedingungen und über die gewählte Laufzeit unverändert weiter\./.test(v), "Ziffer 4: neues Angebot, sonst läuft alles weiter");
  ok(/Die ersten sechs Monate nach der Auszahlung sind ratenfrei/.test(v) && /Die ersten achtzehn Monate sind zinsfrei; ab dem neunzehnten Monat/.test(v), "sechs Monate ratenfrei, achtzehn zinsfrei");
  ok(/zahlt der Auftraggeber einmalig 2\.099 €/.test(v) && /und die Bürgin die Bürgschaft nach Ziffer 5 übernommen hat, wird das Erfolgshonorar von [\d.]+ € fällig/.test(v), "Beginn nur die Übernahme, Erfolgshonorar erst mit der Bürgschaft");
  // Die Anlage (Widerrufsbelehrung) sagt selbst „Gilt, wenn der Auftraggeber als Verbraucher handelt“ und bleibt wie sie ist; geprüft werden die Ziffern davor.
  const ziffern = (x: string) => { const i = x.lastIndexOf("Anlage — Widerrufsbelehrung"); if (i < 0) throw new Error("Anlage nicht gefunden"); return x.slice(0, i); };
  ok(/als Unternehmer \(§ 14 BGB\)/.test(v) && !/als Verbraucher/.test(ziffern(v)), "Unternehmer, kein Widerspruch „als Verbraucher“ in den Ziffern", ziffern(v).match(/.{60}als Verbraucher.{60}/)?.[0]);
  ok(/als Verbraucher/.test(ziffern(vertrag(daten(alt(ROH, "unternehmer"))))), "ohne „unternehmer“ bleibt der bisherige Satz");
  ok(/kann die Gesellschaft auf Wunsch eine Aufstockung beantragen oder die Finanzierung über ein anderes Institut umschulden/.test(vertrag(daten(alt(ROH, "umschuldungAngebot")))), "ohne den Schalter bleibt der bisherige Satz");
  ok(vertrag(daten(alt(ROH, "dueDiligence"))) === v, "Due Diligence ändert den Vertrag nicht");
  console.log("\n── C Seite, Regler, Fragen");
  ok(s.dueDiligence === true && !("dueDiligence" in C.kapitalCSeite(daten(alt(ROH, "dueDiligence")))), "der Seiten-Schlüssel folgt dem Schalter");
  ok(!/mit der Eintragung Ihrer Gesellschaft/.test(alles) && /Bürgschaft ausgestellt ist/.test(s.rahmen.honorarZeile) && /Übernahme/.test(s.rahmen.heuteZeile), "Regler: Honorar mit der Bürgschaft, keine Eintragung", s.rahmen);
  ok(s.konditionen.schritte.length === 4 && s.konditionen.schritte[2].wann === "Nach Monat 18" && s.konditionen.schritte[3].wann === "Sonst ab Monat 19", "Zeitleiste: 6 · 18 · neues Angebot · sonst weiter", s.konditionen.schritte);
  ok(s.fragen.liste.some((f: any) => f.frage === "Was passiert nach Monat 18?") && !s.fragen.liste.some((f: any) => /Laufzeit später ändern/.test(f.frage)), "Frage zu Monat 18");
  ok(/laut Gründungsurkunde/.test(s.bestand.karte.statusZeile) && !/geprüft haben|laut Register/.test(JSON.stringify(s.bestand)), "Gesellschaft: nur, was vorliegt", s.bestand.fuss);
  ok(!/wenige[rn]? Stunden/.test(alles + JSON.stringify(a)) && /Due Diligence/.test(a.sub) && /ein bis drei Werktagen/.test(a.sub) && !/Name/.test(a.sub), "keine Stunden, kein Name zu wählen", a.sub);
  console.log("\n── D nach dem Klick");
  const wahl: any = { laufzeitJahre: 10, llc: { wunsch: "MUSTER HOLDING", alternative1: "", alternative2: "" } };
  const e: any = C.kapitalCEingangSicht({ parameter: par, wahl, eingereichtAm: "2026-12-30T09:00:00.000Z", bindungBis: "2027-01-06" });
  ok(e.schritte[0].titel === "Unsere Due Diligence" && /Priorität/.test(e.schritte[0].text) && /6\. Januar 2027/.test(e.schritte[0].text) && e.schritte.length === 4, "Eingangsansicht", e.schritte);
  const m: any = C.kapitalCEingangMail({ ref: d.ref, kunde: KUNDE as any, parameter: par, wahl, eingereichtAm: "2026-12-30T09:00:00.000Z", bindungBis: "2027-01-06", llc: "Muster Holding LLC", ansprech: null });
  const mt = JSON.stringify(m); ok(/Due Diligence/.test(mt) && /ein bis drei Werktagen/.test(mt) && !/Stunden/.test(mt) && /noch keine Annahme/.test(mt) && /entstehen Ihnen keine Kosten/.test(mt), "Eingangsmail mit allen Pflichtsätzen", m.absaetze);
  const mAlt = JSON.stringify(C.kapitalCEingangMail({ ref: d.ref, kunde: KUNDE as any, parameter: daten(alt(ROH, "dueDiligence")).parameter, wahl, eingereichtAm: "2026-12-30T09:00:00.000Z", bindungBis: "2027-01-06", llc: "Muster Holding LLC", ansprech: null }));
  ok(/wenige[rn]? Stunden/.test(mAlt) && !/Due Diligence/.test(mAlt), "ohne den Schalter die bisherige Mail");
  console.log("\n── E Wörter");
  const raum = C.KAPITAL_C_DUE_DILIGENCE.raum; const texte = [JSON.stringify(raum), raum.lead("Muster Holding LLC"), raum.hakenWahl("a", "b"), raum.rahmenSub("a", "b"), raum.erfolg.jahr1("x"), JSON.stringify(raum.schritte("Max Beispiel")), C.kapitalCUmschuldungSatz(par), alles, a.sub, mt].join(" ");
  ok(!/bis zu\b|garantiert\b|unverbindlich|risikolos/i.test(texte), "Hauswörter", texte.match(/.{30}(bis zu\b|garantiert\b|unverbindlich|risikolos).{30}/i)?.[0]);
  for (const usd of [50_000, 250_000, 750_000]) { const p = C.kapitalCRahmenAnwenden(par, usd); console.log(`   ${C.kapitalCUsd(usd)} → Rahmen ${C.kapitalCEur(p.betragCents)}, Erfolgshonorar ${C.kapitalCEur(p.erfolgCents)}, Rate bei zehn Jahren ${C.kapitalCEurCent(C.kapitalCPlan(p, 10).monatsrateCents)}`); }
} else {
  const { sqlPool } = await import("../server/lib/db-pool"); const A = await import("../server/lib/fiaon-global-angebot");
  await A.ensureAngebotTabellen();
  const i = process.argv.indexOf("--nachsehen");
  if (i < 0) {
    const [person] = (await sqlPool`INSERT INTO fiaon_persons (person_ref) VALUES (${`PRUEF-${Date.now()}`}) RETURNING id`) as any[];
    const r: any = await KS.kapitalCAnlegen({ kunde: { ...KUNDE, email: `dd-${Date.now()}@pruef.invalid` }, buergin: BUERGIN, personId: person.id, parameter: ROH, gueltigBis: "2027-01-12" } as any, "Prüfstand E-660");
    if (!r.ok) throw new Error(r.error);
    console.log(`REF ${r.ref}\nLINK ${String(r.link).replace("/business/angebot/", "/business/pruefung/")}`);
  } else {
    const ref = String(process.argv[i + 1]); const z: any = await A.angebotLesen({ ref }); const sch = typeof z.schalter === "string" ? JSON.parse(z.schalter) : z.schalter;
    ok(z.status === "eingereicht" && !!sch.pruefung?.bindungBis, "eingereicht mit Prüfvermerk", { s: z.status, p: sch.pruefung });
    const todos = (await sqlPool`SELECT titel, text FROM fiaon_betreiber_todos WHERE schluessel LIKE ${`global:${ref}:%`}`) as any[]; ok(todos.length > 0, "Aufgabe an Justin", todos.map((t) => t.titel));
    const erg: any = await KS.kapitalCAuftragAnnehmen(Number(z.id), "Prüfstand E-660").catch((e: any) => ({ ok: false, error: String(e?.message ?? e) }));
    ok(erg.ok !== false, "Annahme wie im Chefbüro", erg);
    await new Promise((r) => setTimeout(r, 2500));
    const z2: any = await A.angebotLesen({ ref }); ok(z2.status === "angenommen" && !!z2.auftrag_ref, "angenommen, Akte angelegt", { s: z2.status, a: z2.auftrag_ref, f: z2.nacharbeit_fehler });
    const [ap] = (await sqlPool`SELECT amount_due, payment_status FROM fiaon_applications WHERE ref = ${String(z2.auftrag_ref)}`.catch(() => [])) as any[]; ok(ap && /2099/.test(String(ap.amount_due).replace(/\D/g, "")), "Rechnung über die Übernahme: 2.099 €", ap);
  }
  await sqlPool.end().catch(() => {});
}
console.log(fehler ? `\n${fehler} ROT von ${n}` : `\n✓ E-660: ${n}/${n} grün`);
process.exit(fehler ? 1 : 0);
