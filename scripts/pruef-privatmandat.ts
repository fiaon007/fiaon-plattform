// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: GLOBAL-MANDAT OHNE RECHNUNG — „PRIVATMANDAT“ (E-571, 14.12.2026)
//
// TEIL A — ohne Datenbank (Standard): Eingabe-Prüfung, Erkennung, Texte (Wortwand, kein „kostenlos“/„Geschenk“, keine
//   Interna), Befugnisse ohne Vergütung (und die Ziffer aller anderen Verträge unverändert), Unterzeichner je Person,
//   Arbeitsablauf „Zahlung entfällt“, Quelltext-Wände (keine Rechnungsnummer, kein Rechnungs-PDF, kein Zahlungsweg,
//   Umsatz nur „paid“, kein IN-Filter kennt 'ohne_rechnung').
// TEIL B — mit lokaler Datenbank (--lokal): legt ein Mandat mit Musterdaten (zwei Personen, Florida, je 50 %) an und prüft
//   Akte, Bestellzeile, Wiederholbarkeit, Chefbüro-Liste/-Akte, Portal (Zahlung „entfällt“, Gruß je Zugang, Nachricht mit
//   Namen), keine Mail, keine Rechnung, kein Umsatz, interne Dokumente unsichtbar, Befugnisse mit zwei Unterzeichnern,
//   Station + US-Telefon über das Ergänzen.
//
// Aufruf:  npx tsx scripts/pruef-privatmandat.ts                    (Exit 1 bei Fehlern)
//          env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin DATABASE_URL=postgresql://…@127.0.0.1:…/fiaon_pruefstand_… \
//            SESSION_SECRET=pruefstand npx tsx scripts/pruef-privatmandat.ts --lokal
// Rotprobe: PRUEF_ROT=1 — verbiegt im Speicher die Verdrahtung (Befugnisse mit Honorar-Satz, Arbeitsablauf ohne
//           „entfällt“, Bestellzeile mit 'pending'); dann MUSS der Lauf rot werden.
// TEIL B schreibt — er weigert sich, wenn DATABASE_URL nicht auf 127.0.0.1/localhost zeigt, der Name der Datenbank weder
// „pruefstand“ noch „wegwerf“ enthält oder ein Mail-Schlüssel gesetzt ist. Nie gegen die Produktion.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const LOKAL = process.argv.includes("--lokal");
const ROT = process.env.PRUEF_ROT === "1";
if (!LOKAL) process.env.DATABASE_URL = "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank";
const WURZEL = join(import.meta.dirname, "..");
const lies = (p: string) => readFileSync(join(WURZEL, p), "utf8");

let fehler = 0; let n = 0;
const ok = (b: boolean, was: string, zusatz?: unknown) => { n++; if (!b) { fehler++; console.log(`  FEHLER  ${was}`, zusatz !== undefined ? JSON.stringify(zusatz).slice(0, 500) : ""); } };
const abschnitt = (t: string) => console.log(`\n── ${t}`);

const P = await import("../shared/fiaon-global-privatmandat");
const B = await import("../shared/fiaon-global-befugnisse");
const U = await import("../shared/fiaon-global-us-dokumente");
const AB = await import("../shared/fiaon-global-arbeitsablauf");
const { wandPruefen, wandUrteil } = await import("../shared/fiaon-wortverbote");
const { paket, istGlobalPaket, istAngebotsPaket } = await import("../shared/fiaon-pakete");
const { produktkategorie } = await import("../shared/fiaon-produktkategorie");

// Musterdaten — keine echten Personen.
const MUSTER = {
  sprache: "de", grund: "Prüfstand: Mandat ohne Rechnung mit Musterdaten", zustaendigAgentId: 0,
  ansprechpartner: { anrede: "Herr", vorname: "Max", nachname: "Muster", email: "max.muster@beispiel.example", sprache: "de", telefon: "+49 170 0000001",
    anschrift: { strasse: "Musterweg 1", plz: "10115", ort: "Berlin", land: "DE" }, anteil: 50 },
  weitere: [{ anrede: "Frau", vorname: "Erika", nachname: "Beispiel", email: "erika.beispiel@beispiel.example", sprache: "de",
    anschrift: { strasse: "Beispielgasse 2", plz: "10117", ort: "Berlin", land: "DE" }, anteil: 50 }],
  gesellschaft: { wunschname: "Muster Beispiel Holdings LLC", bundesstaat: "Florida", form: "LLC", gegenstand: "Beteiligungen und Beratung", zweckEn: "Holding and consulting" },
};
const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x));

// ═══ TEIL A ═════════════════════════════════════════════════════════════════
abschnitt("A1 Eingabe prüfen");
{
  const p = P.privatMandatPruefen(MUSTER);
  ok(p.ok, "Musterdaten gehen durch", p);
  if (p.ok) {
    ok(p.daten.gesellschaft.wunschname === "Muster Beispiel Holdings", "„LLC“ am Wunschnamen wird abgeschnitten", p.daten.gesellschaft.wunschname);
    ok(p.daten.gesellschaft.bundesstaat === "FL", "Florida → FL", p.daten.gesellschaft.bundesstaat);
    const m = P.privatMitglieder([p.daten.ansprechpartner, ...p.daten.weitere]);
    ok(!!m && m.length === 2 && m.every((x) => x.anteil === 50) && /Germany$/.test(m[0].anschrift), "Mitglieder je 50 %, Anschrift englisch", m);
  }
  const fall = (was: string, f: (x: any) => void, feld: RegExp) => { const x = kopie(MUSTER) as any; f(x); const r = P.privatMandatPruefen(x); ok(!r.ok && feld.test(r.feld), was, r); };
  fall("ohne Grund abgelehnt", (x) => { x.grund = ""; }, /^grund$/);
  fall("gleiche Adresse zweimal abgelehnt", (x) => { x.weitere[0].email = "MAX.muster@beispiel.example"; }, /email/);
  fall("Anteil nur bei einer Person abgelehnt", (x) => { delete x.weitere[0].anteil; }, /anteil/);
  fall("Anteile ≠ 100 % abgelehnt", (x) => { x.weitere[0].anteil = 40; }, /anteil/);
  fall("unbekannter Bundesstaat abgelehnt", (x) => { x.gesellschaft.bundesstaat = "Bavaria"; }, /bundesstaat/);
  fall("Anrede außer Herr/Frau abgelehnt", (x) => { x.ansprechpartner.anrede = "Dr."; }, /anrede/);
  fall("Land nicht als Kürzel abgelehnt", (x) => { x.ansprechpartner.anschrift.land = "Deutschland"; }, /land/);
  const ohneAnteil = kopie(MUSTER) as any; delete ohneAnteil.ansprechpartner.anteil; delete ohneAnteil.weitere[0].anteil;
  const r = P.privatMandatPruefen(ohneAnteil);
  ok(r.ok && P.privatMitglieder([r.daten.ansprechpartner, ...r.daten.weitere]) === null, "ohne Anteile: keine Mitgliederliste (Vorgabe der Dokumente bleibt)");
}

abschnitt("A2 Erkennung und Katalog");
{
  ok(P.istPrivatmandat({ ohneRechnung: true }) && P.istPrivatmandat(JSON.stringify({ ohneRechnung: true })) && P.istPrivatmandat(JSON.stringify(JSON.stringify({ ohneRechnung: true }))), "erkannt als Objekt, JSON-Text und doppelt kodiert (E-238)");
  ok(!P.istPrivatmandat({ firmenangebot: true }) && !P.istPrivatmandat(null) && !P.istPrivatmandat("kaputt"), "andere Akten nicht erkannt");
  ok(istGlobalPaket(P.PRIVATMANDAT_PAKET) && istAngebotsPaket(P.PRIVATMANDAT_PAKET) && paket(P.PRIVATMANDAT_PAKET)?.preisCents === 0, "Schlüssel: Kategorie global, Betrag aus der Zeile, Katalogpreis 0");
  ok(produktkategorie({ type: "business", ref: "FIAON-X", pack_key: P.PRIVATMANDAT_PAKET }) === "global", "Produktkategorie „global“ (keine Privat-Erinnerung, keine Rückholung, keine Kontoaktivierung)");
}

abschnitt("A3 Texte");
{
  for (const s of ["de", "en"] as const) {
    const alle = Object.values(P.PRIVATMANDAT_WORTE[s]).join(" \n ");
    ok(!/kostenlos|gratis|geschenk|free of charge|\bgift\b|\bfree\b/i.test(alle), `${s}: kein „kostenlos“/„Geschenk“`, alle);
    ok(!/provision|anbieter|bank-tauglich|banktauglich|commission|provider/i.test(alle), `${s}: keine Interna`, alle);
  }
  ok(P.PRIVATMANDAT_WORTE.de.keineRechnung === "Für diesen Auftrag stellen wir Ihnen keine Rechnung.", "DE-Satz zur Rechnung");
  ok(P.PRIVATMANDAT_WORTE.en.keineRechnung === "There is no invoice for this engagement.", "EN-Satz zur Rechnung");
  ok(/\bSie\b|Ihre?\b/.test(P.PRIVATMANDAT_WORTE.de.begruessung), "Begrüßung gesiezt");
  for (const satz of Object.values(P.PRIVATMANDAT_WORTE.de)) ok(wandUrteil(wandPruefen(satz)).sendbar, `Wortwand: „${satz}“`, wandPruefen(satz));
}

abschnitt("A4 Befugnisse ohne Vergütung");
{
  const zwei = [{ name: "Max Muster", anschrift: "Musterweg 1, 10115 Berlin, Deutschland" }, { name: "Erika Beispiel", anschrift: "Beispielgasse 2, 10117 Berlin, Deutschland" }];
  const basis = { ref: "FIAON-MUSTER-0001", kunde: "Max Muster", unterzeichner: "Max Muster", anschrift: "", vertragFassung: P.PRIVATMANDAT_FASSUNG, vertragAm: null, weiblich: false };
  for (const s of ["de", "en"] as const) {
    let inh = B.ergaenzungInhalt({ ...basis, sprache: s, privatmandat: { personen: zwei } });
    // Rotprobe: so sähe es aus, wenn das Mandat die Ziffer der bezahlten Verträge bekäme.
    if (ROT) inh = { ...inh, abschnitte: [{ titel: "§ 1", absaetze: B.befugnisseAbsaetze(s === "en" ? "en" : "auftraggeber") }, ...inh.abschnitte.slice(1)] };
    const text = JSON.stringify(inh);
    // „the related fees“ (Gebühren des Bundesstaats) ist keine Vergütung — gesucht wird die Vergütung von FIAON oder der Partner.
    ok(!/Vergütung|Honorar|vergütet|remuneration|their fees|FIAON pays/i.test(text), `${s}: kein Bezug auf Vergütung oder Honorare`, text.match(/.{40}(Vergütung|Honorar|their fees|FIAON pays).{40}/i)?.[0]);
    ok(!/Ergänzung|Addendum/i.test(inh.titel) && !/bezahlt|paid/i.test(text), `${s}: kein „Ergänzung zu Ihrem Auftrag“, kein „bezahlt“`);
    ok(inh.parteien.length === 3 && (s === "de" ? /jeweils „Auftraggeber“/ : /each a “Client”/).test(inh.parteien[2]), `${s}: beide Personen als Parteien, jeweils Auftraggeber`, inh.parteien);
    ok((s === "de" ? /Mandat FIAON-MUSTER-0001/ : /engagement FIAON-MUSTER-0001/).test(inh.praeambel), `${s}: Präambel nennt das Mandat`, inh.praeambel);
  }
  const de = B.befugnisseSaetze("auftraggeber", { vertragWort: "Mandat", ohneVerguetung: true }).join(" ");
  ok(/zur Durchführung dieses Mandats/.test(de) && /für die Dauer des Mandats/.test(de), "„dieses Mandats“ statt „dieses Vertrags“");
  // Alle anderen Verträge: Ziffer unverändert (der Honorar-Satz steht weiter darin).
  ok(B.befugnisseSaetze("auftraggeber").some((x) => x.includes("ihre Honorare trägt FIAON im Rahmen des Vertrags")), "Verträge: Honorar-Satz unverändert (de)");
  ok(B.befugnisseSaetze("en").some((x) => x.includes("FIAON pays their fees within the scope of this engagement")), "Verträge: Honorar-Satz unverändert (en)");
  ok(B.befugnisseSaetze("auftraggeber", { vertragWort: "Auftrag" }).some((x) => x.includes("dieses Auftrags")), "Paketauftrag: „dieses Auftrags“ unverändert");
  for (const satz of B.befugnisseSaetze("auftraggeber", { vertragWort: "Mandat", ohneVerguetung: true })) ok(wandUrteil(wandPruefen(satz)).sendbar, "Wortwand Befugnisse (Mandat)", satz.slice(0, 80));
  ok(B.PRIVATMANDAT_BEFUGNISSE_TITEL.de === "Ihre Befugnisse für FIAON" && !/Ergänzung/.test(B.PRIVATMANDAT_BEFUGNISSE_TEXT.de), "Titel im Portal ohne „Ergänzung“");
}

abschnitt("A5 Unterzeichner je Person");
{
  const k: any = {
    ref: "FIAON-MUSTER-0001", sprache: "de", kundeName: "Max Muster", kundeAnschrift: "Musterweg 1, 10115 Berlin, Germany", kundeEmail: "max.muster@beispiel.example", kundeTelefon: "",
    firmaName: "", weiblich: false, vertragFassung: P.PRIVATMANDAT_FASSUNG, vertragAm: null,
    llc: { name: "Muster Beispiel Holdings", bundesstaat: "FL", gegruendetAm: null, aktenzeichen: "", ein: "", usAdresse: "", agentAdresse: "", usTelefon: "", kontaktperson: "" },
    angaben: {},
    privatmandat: { personen: [{ name: "Max Muster", anschrift: "Musterweg 1, 10115 Berlin, Germany", email: "max.muster@beispiel.example" }, { name: "Erika Beispiel", anschrift: "Beispielgasse 2, 10117 Berlin, Germany", email: "erika.beispiel@beispiel.example" }] },
  };
  const u = U.unterzeichnerVon("fiaon_befugnisse", k);
  ok(u.length === 2 && u[0].email === "max.muster@beispiel.example" && u[1].email === "erika.beispiel@beispiel.example" && u.every((x) => x.art === "kunde"), "zwei Unterzeichner, jeder mit eigener Adresse", u);
  const d = U.satzDokument("fiaon_befugnisse", k, "MUSTER01") as any;
  ok(d.bloecke.filter((b: any) => b.art === "unterschrift").length === 2, "zwei Unterschriftsfelder im PDF");
  ok(/Mandat FIAON-MUSTER-0001/.test(d.fuss) && !/Auftrag FIAON/.test(d.fuss), "Fußzeile „Mandat“", d.fuss);
  ok(U.formularFehlend("fiaon_befugnisse", k).length === 0, "Befugnisse vollständig erzeugbar");
  const { privatmandat: _weg, ...ohne } = k;
  ok(U.unterzeichnerVon("fiaon_befugnisse", ohne).length === 1, "andere Mandate: weiter EIN Unterzeichner");
  ok(!("privatmandat" in ohne) && JSON.stringify(ohne).indexOf("privatmandat") < 0, "andere Mandate: Schnappschuss ohne neuen Schlüssel (Prüfsumme bleibt)");
}

abschnitt("A6 Arbeitsablauf: Zahlung entfällt");
{
  const st = AB.ablaufStand({ status: "gestartet", bezahltAm: null, ohneRechnung: !ROT, schritte: [], haken: {} });
  const z = st.schritte.find((x) => x.key === "s01_zahlung");
  ok(z?.zustand === "erledigt" && /entfällt/.test(z.quelle), "Schritt „Zahlung“ erledigt mit „entfällt“", z);
  const offen = AB.ablaufStand({ status: "offen", bezahltAm: null, schritte: [], haken: {} }).schritte.find((x) => x.key === "s01_zahlung");
  ok(offen?.zustand !== "erledigt", "Gegenprobe: offener Auftrag bleibt „Zahlung noch offen“", offen);
}

abschnitt("A7 Quelltext-Wände");
{
  const inv = lies("server/fiaon-invoice.ts");
  ok(/payment_status ?\?\? ""\) === "ohne_rechnung"\) return null/.test(inv), "ensureInvoiceNumber vergibt keine Nummer für 'ohne_rechnung'");
  ok(/"ohne_rechnung"\) return null/.test(lies("server/lib/fiaon-rechnung-pdf.ts")), "rechnungAlsPdf zeichnet keine Rechnung");
  const auf = lies("server/lib/fiaon-global-auftrag.ts");
  ok(/=== PRIVATMANDAT_ZAHLSTATUS\) return null/.test(auf), "globalRechnungPdf: keine Rechnung");
  ok(/zahlungsseite: r\.payment_reference && !ohneRechnung/.test(auf) && /rechnungUrl: r\.payment_reference && !ohneRechnung/.test(auf), "Liste der Leitung: kein Rechnungs-/Zahlungsweg");
  const ber = lies("server/lib/fiaon-global-bereich.ts");
  ok(/zahlung: ohneRechnung \? \{ status: "entfaellt", ohneRechnung: true \}/.test(ber), "Portal/Office: Zahlung „entfällt“");
  ok(/rechnungUrl: s\.ohneRechnung \? null/.test(ber) && /rechnungUrl: l\.b\.payment_reference && !s\.ohneRechnung/.test(ber), "Portal/Office: kein Rechnungs-Link");
  const ums = lies("server/lib/fiaon-umsatz-quelle.ts");
  ok((ums.match(/payment_status = 'paid'/g) ?? []).length >= 2 && !/ohne_rechnung/.test(ums), "Umsatz-Quelle zählt nur 'paid'");
  // Kein IN-Filter des Servers darf 'ohne_rechnung' als „offen“ führen: der Wert steht nur an den Wänden selbst.
  const treffer: string[] = [];
  const durch = (dir: string) => { for (const f of readdirSync(join(WURZEL, dir))) { const p = join(dir, f); if (statSync(join(WURZEL, p)).isDirectory()) durch(p); else if (/\.ts$/.test(f) && /ohne_rechnung/.test(lies(p))) treffer.push(p); } };
  durch("server");
  const erlaubt = ["server/fiaon-invoice.ts", "server/lib/fiaon-rechnung-pdf.ts", "server/lib/fiaon-global-privatmandat.ts"];
  ok(treffer.every((t) => erlaubt.includes(t)), "'ohne_rechnung' steht im Server nur an den Rechnungs-Wänden (sonst über PRIVATMANDAT_ZAHLSTATUS)", treffer);
  ok(P.PRIVATMANDAT_ZAHLSTATUS === "ohne_rechnung" && !["pending", "pending_payment", "claimed_paid", "expired", "paid", "unpaid", ""].includes(P.PRIVATMANDAT_ZAHLSTATUS), "Zahlstatus ist keiner der offenen/bezahlten Werte");
  const pm = lies("server/lib/fiaon-global-privatmandat.ts");
  ok(!/fetch\(|\/api\/fiaon\/application|bestellungFuerAntrag\(|mailDirektSenden|globalMailSenden\(|bereichMail\(/.test(pm), "Anlage: kein Loopback, keine Bestellung, keine Mail");
  ok(/nurLink: true/.test(pm) && !/einladungSenden\(konto\.id, \{ von: agent\.name \}\)/.test(pm), "Zugänge nur als Link (keine Einladungsmail)");
  ok(/\$\{PRIVATMANDAT_ZAHLSTATUS\}, \$\{null\}, \$\{null\}/.test(pm), "Bestellzeile: Zahlstatus 'ohne_rechnung', Verwendungszweck vom Trigger, kein Betrag");
  ok(/firmenangebot: true/.test(pm), "Automatik-Mails gesperrt (Merkmal firmenangebot)");
  const fp = lies("server/lib/fiaon-global-firma-post.ts");
  ok(/\(g\.bestaetigungen->>'firmenangebot'\) = 'true' AND LOWER\(TRIM\(COALESCE\(g\.email/.test(fp) && /ko\.email = \$\{a\}/.test(fp), "Mail-Wand kennt beide Personen (Akte und verknüpfter Zugang)");
  const u = lies("server/lib/fiaon-global-unterschrift.ts");
  ok(/fremdesKonto/.test(u) && /kontoAdressenZurRef/.test(u), "Unterschrift: Code nie an eine andere angemeldete Person");
  const route = lies("server/routes/fiaon-global-bereich.ts");
  ok(/kontoId: z\?\.weg === "sitzung"/.test(route) && /autor = z\?\.weg === "sitzung"/.test(route), "Portal: Gruß je Zugang, Nachricht mit Namen");
}

// ═══ TEIL B — lokale Datenbank ═════════════════════════════════════════════
if (LOKAL) {
  const url = String(process.env.DATABASE_URL ?? "");
  let ziel: URL | null = null;
  try { ziel = new URL(url); } catch { /* unten */ }
  const name = ziel?.pathname.replace(/^\//, "") ?? "";
  if (!ziel || !["127.0.0.1", "localhost"].includes(ziel.hostname) || !/pruefstand|wegwerf/.test(name)) {
    console.error("ABBRUCH: Teil B schreibt — nur gegen eine lokale Prüfstand-/Wegwerf-Datenbank (127.0.0.1, Name mit „pruefstand“ oder „wegwerf“).");
    process.exit(2);
  }
  if (process.env.BREVO_API_KEY || process.env.MAKE_WEBHOOK_URL) { console.error("ABBRUCH: Ein Mail-Weg ist gesetzt. Bitte mit env -i starten."); process.exit(2); }
  const { sqlPool } = await import("../server/lib/db-pool");
  try {
    const PM = await import("../server/lib/fiaon-global-privatmandat");
    const L = await import("../server/lib/fiaon-global-bereich");
    const M = await import("../server/lib/fiaon-global-mandat");
    const A = await import("../server/lib/fiaon-global-auftrag");
    const K = await import("../server/lib/fiaon-global-konto");
    const { UMSATZ_QUELLE_SQL } = await import("../server/lib/fiaon-umsatz-quelle");
    const { ensureInvoiceNumber } = await import("../server/fiaon-invoice");
    const { rechnungAlsPdf } = await import("../server/lib/fiaon-rechnung-pdf");

    abschnitt("B1 Saat und Anlage");
    const [ag] = (await sqlPool`
      INSERT INTO fiaon_agents (name, email, first_name, last_name, active, is_test_account)
      VALUES ('Muster Mitarbeiterin', 'muster.mitarbeiterin@beispiel.example', 'Muster', 'Mitarbeiterin', TRUE, FALSE) RETURNING id`) as any[];
    const agent = { id: Number(ag.id), name: "Muster Mitarbeiterin" };
    const mailVorher = Number(((await sqlPool`SELECT COUNT(*)::int AS n FROM fiaon_mail_log`.catch(() => [{ n: 0 }])) as any[])[0].n);
    const e1 = await PM.globalPrivatMandatAnlegen({ ...MUSTER, zustaendigAgentId: agent.id }, agent);
    ok(e1.ok && !e1.schon, "angelegt", e1);
    if (!e1.ok) throw new Error("Anlage gescheitert");
    const ref = e1.ref;
    console.log(`  ref ${ref}`);
    ok(e1.zugaenge.length === 2 && e1.zugaenge.every((z) => z.status === "eingeladen" && !!z.link && /\/business\/zugang#e=/.test(z.link)), "zwei Zugänge mit Einladungslink", e1.zugaenge.map((z) => ({ ...z, link: !!z.link })));

    abschnitt("B2 Bestellzeile und Akte");
    const [b] = (await sqlPool`SELECT * FROM fiaon_applications WHERE ref = ${ref}`) as any[];
    // Rotprobe: so sähe eine Bestellung mit offener Zahlung aus.
    const zahl = ROT ? "pending" : String(b.payment_status);
    ok(zahl === "ohne_rechnung" && b.amount_due == null && b.invoice_number == null && b.person_id == null && b.assigned_agent_id == null, "ohne Betrag, Rechnungsnummer, Person, Betreuer", { zahl, amount: b.amount_due, inv: b.invoice_number, person: b.person_id });
    ok(b.pack_key === "global_individuell" && b.type === "business" && !!b.payment_reference, "Schlüssel global_individuell, Verwendungszweck vom Trigger (Pflichtspalte)");
    const [g] = (await sqlPool`SELECT * FROM fiaon_global_auftraege WHERE ref = ${ref}`) as any[];
    ok(g.status === "gestartet" && !!g.gestartet_am && g.bezahlt_am == null && g.quelle === "privatmandat" && Number(g.zustaendig_agent_id) === agent.id, "Akte gestartet, nicht bezahlt, zuständig", { s: g.status, q: g.quelle });
    ok(g.bestaetigungen?.ohneRechnung === true && g.bestaetigungen?.firmenangebot === true && g.bestaetigungen?.personen?.length === 2, "bestaetigungen als Objekt (sql.json), zwei Personen", typeof g.bestaetigungen);
    ok(g.gesellschaft?.bundesstaat === "FL" && g.gesellschaft?.form === "LLC" && g.gesellschaft?.name === "Muster Beispiel Holdings" && g.gesellschaft?.geprueft === false, "Gesellschaft: Florida, LLC, Wunschname vorgemerkt", g.gesellschaft);
    ok(g.formular_angaben?.mitglieder?.length === 2 && g.formular_angaben.mitglieder.every((m: any) => Number(m.anteil) === 50), "Mitglieder je 50 % in formular_angaben", g.formular_angaben);
    ok(Number(g.etappe) === 1, "Etappe 1 (Gründung und Dokumente)");

    abschnitt("B3 Wiederholbar");
    const e2 = await PM.globalPrivatMandatAnlegen({ ...MUSTER, zustaendigAgentId: agent.id }, agent);
    ok(e2.ok && e2.schon && e2.ref === ref, "zweiter Aufruf: dasselbe Mandat", e2);
    const [zahlen] = (await sqlPool`
      SELECT (SELECT COUNT(*)::int FROM fiaon_global_auftraege WHERE quelle = 'privatmandat') AS akten,
             (SELECT COUNT(*)::int FROM fiaon_applications WHERE payment_status = 'ohne_rechnung') AS zeilen,
             (SELECT COUNT(*)::int FROM fiaon_global_konto_refs WHERE ref = ${ref}) AS refs,
             (SELECT COUNT(*)::int FROM fiaon_global_konten WHERE email IN ('max.muster@beispiel.example', 'erika.beispiel@beispiel.example')) AS konten,
             (SELECT COUNT(*)::int FROM fiaon_global_verlauf WHERE ref = ${ref} AND art = 'begruessung') AS gruss,
             (SELECT COUNT(*)::int FROM fiaon_global_dokumente WHERE ref = ${ref} AND pflicht_key = 'fiaon_befugnisse' AND geloescht_am IS NULL) AS befugnisse`) as any[];
    ok(zahlen.akten === 1 && zahlen.zeilen === 1 && zahlen.refs === 2 && zahlen.konten === 2 && zahlen.gruss === 1 && zahlen.befugnisse === 1, "nichts doppelt", zahlen);
    if (e1.ok && e2.ok) {
      ok(e2.zugaenge.every((z) => !!z.link), "Links erneut ausgegeben");
      const [k2] = (await sqlPool`SELECT einladung_anzahl FROM fiaon_global_konten WHERE email = 'erika.beispiel@beispiel.example'`) as any[];
      ok(Number(k2.einladung_anzahl) === 1, "dieselbe Einladungsmarke (der erste Link bleibt gültig)", k2);
    }

    abschnitt("B4 Keine Rechnung, kein Umsatz, keine Mail");
    ok(await ensureInvoiceNumber(sqlPool, ref) === null, "ensureInvoiceNumber → keine Nummer");
    ok(await rechnungAlsPdf(String(b.payment_reference)) === null, "rechnungAlsPdf → nichts");
    ok(await A.globalRechnungPdf(ref) === null, "globalRechnungPdf → nichts");
    const [inv] = (await sqlPool`SELECT invoice_number FROM fiaon_applications WHERE ref = ${ref}`) as any[];
    ok(inv.invoice_number == null, "Rechnungsnummer bleibt leer");
    const umsatz = (await sqlPool.unsafe(`SELECT * FROM (${UMSATZ_QUELLE_SQL}) q WHERE q.ref = $1`, [ref])) as any[];
    ok(umsatz.length === 0, "nicht in der Umsatz-Quelle", umsatz);
    const offen = (await sqlPool`SELECT ref FROM fiaon_applications WHERE ref = ${ref} AND payment_status IN ('pending', 'pending_payment', 'claimed_paid', 'expired', 'paid')`) as any[];
    ok(offen.length === 0, "in keiner Liste offener oder bezahlter Bestellungen");
    const mailNachher = Number(((await sqlPool`SELECT COUNT(*)::int AS n FROM fiaon_mail_log`.catch(() => [{ n: 0 }])) as any[])[0].n);
    ok(mailNachher === mailVorher, "keine Mail (auch kein Versuch im Protokoll)", { mailVorher, mailNachher });
    const F = await import("../server/lib/fiaon-global-firma-post");
    ok(await F.firmaGlobalMailSperre("global_etappe", null, "erika.beispiel@beispiel.example", "System"), "Automatik-Mail an die zweite Person gesperrt (Adresse aus dem Zugang)");
    ok(await F.firmaGlobalMailSperre("global_etappe", g, "max.muster@beispiel.example", "System"), "Automatik-Mail an den Ansprechpartner gesperrt (Merkmal der Akte)");

    abschnitt("B5 Chefbüro");
    const liste = await M.globalMandateListe();
    const zeile = (liste.mandate as any[]).find((m) => m.ref === ref);
    ok(zeile?.ohneRechnung === true && zeile?.status === "gestartet" && zeile?.llc === "Muster Beispiel Holdings" && zeile?.bundesstaat === "FL", "Liste: Kennzeichen, In Arbeit, Gesellschaft", zeile);
    ok(Number((liste.kennzahlen as any).zahlungOffen) === 0, "Kennzahl „Zahlung offen“ zählt es nicht");
    const chef = await M.globalMandatChefSicht(ref) as any;
    ok(chef?.ohneRechnung === true && chef?.zahlung?.status === "entfaellt" && chef?.rechnungUrl == null && chef?.verwendungszweck == null, "Akte: Zahlung entfällt, kein Rechnungsweg", chef?.zahlung);
    ok(chef?.zugaenge?.length === 2, "Akte: beide Zugänge", chef?.zugaenge);
    ok(chef?.paketName === "FIAON Global – Ihr Mandat", "Akte: Name des Mandats", chef?.paketName);
    const ab = AB.ablaufStand({ status: chef.status, bezahltAm: chef.bezahltAm, ohneRechnung: chef.ohneRechnung === true, schritte: chef.schritte, plus: chef.gesellschaftPlus, haken: {} });
    ok(ab.schritte.find((s) => s.key === "s01_zahlung")?.zustand === "erledigt", "Arbeitsablauf: Zahlung erledigt/entfällt");
    const leitung = await A.globalAuftraegeListe();
    const lz = (leitung.zeilen as any[]).find((z) => z.ref === ref);
    ok(lz?.ohneRechnung === true && lz.rechnungUrl == null && lz.zahlungsseite == null && lz.verwendungszweck == null, "Liste „Global-Aufträge“: kein Rechnungs-/Zahlungsweg", lz && { r: lz.rechnungUrl, z: lz.zahlungsseite });
    const zl = await K.kontoZugaengeListe();
    ok(["max.muster@beispiel.example", "erika.beispiel@beispiel.example"].every((e) => zl.find((z) => z.email === e)?.refs.includes(ref)), "Kundenzugänge: beide mit der Referenz");

    abschnitt("B6 Portal");
    const token = A.globalTokenErzeugen(ref, 60 * 60 * 1000);
    const sicht = await L.globalBereichKundenSicht(ref, token) as any;
    ok(sicht?.zahlung?.status === "entfaellt" && sicht?.ohneRechnung === true && sicht?.rechnungUrl == null && sicht?.vertragUrl == null, "Zahlung entfällt, kein Rechnungs-/Vertragslink", sicht?.zahlung);
    ok((sicht?.verlauf as any[]).some((v) => v.text === P.PRIVATMANDAT_WORTE.de.begruessung) && !(sicht?.verlauf as any[]).some((v) => /unterschrieben/.test(v.text)), "Verlauf: Begrüßung, kein „Auftrag … unterschrieben“", sicht?.verlauf);
    const konten = (await sqlPool`SELECT k.id, k.email FROM fiaon_global_konten k JOIN fiaon_global_konto_refs r ON r.konto_id = k.id WHERE r.ref = ${ref} ORDER BY k.id`) as any[];
    const kMax = Number(konten.find((k) => k.email === "max.muster@beispiel.example")?.id);
    const kErika = Number(konten.find((k) => k.email === "erika.beispiel@beispiel.example")?.id);
    const z1 = await M.globalMandatKundenZusatz(ref, token, "de", false, { kontoId: kMax }) as any;
    const z2 = await M.globalMandatKundenZusatz(ref, token, "de", false, { kontoId: kErika }) as any;
    const z0 = await M.globalMandatKundenZusatz(ref, token, "de", false) as any;
    ok(z1.gruss?.anrede === "Herr" && z1.gruss?.nachname === "Muster", "Gruß für das Konto des Ansprechpartners", z1.gruss);
    ok(z2.gruss?.anrede === "Frau" && z2.gruss?.nachname === "Beispiel" && z2.gruss?.vorname === "Erika", "Gruß für das zweite Konto: die angemeldete Person", z2.gruss);
    ok(z0.gruss?.nachname === "Muster", "mit dem Link: wie bisher der Ansprechpartner", z0.gruss);
    ok((z1.gesellschafter as any[])?.length === 2 && (z1.gesellschafter as any[]).every((x) => x.anteil === 50 && !("email" in x) && !("anschrift" in x)), "Gesellschafter: nur Name und Anteil", z1.gesellschafter);
    ok((z1.akte?.rechnungen ?? []).length === 0, "keine Rechnung in der Akte");
    const pflicht = z1.akte?.pflicht as any;
    const bef = pflicht?.eintraege?.find((e: any) => e.key === "fiaon_befugnisse");
    ok(bef?.titel === "Ihre Befugnisse für FIAON" && bef?.stand === "wartet", "Für Sie zu tun: „Ihre Befugnisse für FIAON“ wartet", bef);
    const us = z1.unterschriften as Record<string, { namen: string[] }>;
    ok(Object.values(us).some((x) => x.namen.length === 2 && x.namen.includes("Max Muster") && x.namen.includes("Erika Beispiel")), "beide Personen müssen unterschreiben", us);

    abschnitt("B7 Nachricht mit Namen");
    const nr = await L.globalKundenNachricht(ref, { text: "Musterfrage aus dem Prüfstand.", autor: "Erika Beispiel" });
    ok(nr.ok, "Nachricht angenommen", nr);
    const chef2 = await M.globalMandatChefSicht(ref) as any;
    const nChef = (chef2.nachrichten as any[]).find((x) => x.text === "Musterfrage aus dem Prüfstand.");
    ok(nChef?.von === "kunde" && nChef?.autor === "Erika Beispiel", "Chefbüro sieht, wer geschrieben hat", nChef);
    const z3 = await M.globalMandatKundenZusatz(ref, token, "de", false, { kontoId: kErika }) as any;
    const nKunde = (z3.nachrichten as any[]).find((x) => x.text === "Musterfrage aus dem Prüfstand.");
    ok(nKunde && nKunde.autor === null, "Portal: Kunden-Nachricht wie bisher ohne Namen", nKunde);
    const [todo] = (await sqlPool`SELECT titel FROM fiaon_betreiber_todos WHERE schluessel LIKE ${`global:${ref}:nachricht:%`} LIMIT 1`.catch(() => [])) as any[];
    ok(!todo || /Erika Beispiel/.test(String(todo.titel)), "Aufgabe nennt die Person", todo);

    abschnitt("B7b Befugnisse: jede Person unterschreibt selbst — der Code geht an sie");
    {
      const UN = await import("../server/lib/fiaon-global-unterschrift");
      const [orig] = (await sqlPool`SELECT id FROM fiaon_global_dokumente WHERE ref = ${ref} AND pflicht_key = 'fiaon_befugnisse' AND unterschrift_von_id IS NULL AND geloescht_am IS NULL LIMIT 1`) as any[];
      const geraet = { ip: "46.124.10.20", userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" };
      const letzter = async () => ((await sqlPool`SELECT email, unterzeichner_nr FROM fiaon_global_unterschrift_codes WHERE ref = ${ref} ORDER BY id DESC LIMIT 1`) as any[])[0];
      await UN.unterschriftStarten(ref, orig.id, { zustimmung: true, name: "Max Muster" }, { weg: "sitzung", kontoEmail: "erika.beispiel@beispiel.example" }, geraet);
      const c1 = await letzter();
      ok(c1?.email === "max.muster@beispiel.example" && Number(c1?.unterzeichner_nr) === 1, "angemeldet als zweite Person, Name der ersten getippt → Code an die erste, nie an die angemeldete", c1);
      await UN.unterschriftStarten(ref, orig.id, { zustimmung: true, name: "Erika Beispiel" }, { weg: "sitzung", kontoEmail: "erika.beispiel@beispiel.example" }, geraet);
      const c2 = await letzter();
      ok(c2?.email === "erika.beispiel@beispiel.example" && Number(c2?.unterzeichner_nr) === 2, "eigener Name → Code an die eigene Adresse", c2);
      await UN.unterschriftStarten(ref, orig.id, { zustimmung: true, name: "Max Muster" }, { weg: "sitzung", kontoEmail: "max.muster@beispiel.example" }, geraet);
      const c3 = await letzter();
      ok(c3?.email === "max.muster@beispiel.example", "erste Person angemeldet → Code an ihr Konto (wie bisher)", c3);
    }

    abschnitt("B8 Ergänzen: interne Dokumente, Station, US-Telefon");
    const png = Buffer.from("89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D4944415478DA63F8FFFF3F0005FE02FEA7D6A4C40000000049454E44AE426082", "hex");
    const pdf = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n" + " ".repeat(64), "latin1");
    const er = await PM.globalPrivatMandatErgaenzen(ref, {
      usTelefon: "+1 305 555 0100",
      dokumente: [{ inhalt: png, dateiname: "reisepass_muster.png", titel: "Reisepass – Max Muster", art: "reisepass", sichtbar: false }, { inhalt: pdf, dateiname: "Fahrplan.pdf", titel: "Ihr Fahrplan", art: "info", sichtbar: true }],
      stationen: [{ schluessel: "articles", status: "in_arbeit", intern: "Gründung beim Partner beauftragt (Muster)", still: true }],
    }, agent);
    ok(er.ok && er.ergaenzung.schritte.every((s) => s.ok), "alle Schritte ok", er);
    const s2 = await L.globalBereichKundenSicht(ref, token) as any;
    ok(!(s2.dokumente as any[]).some((d) => d.art === "reisepass") && (s2.dokumente as any[]).some((d) => d.art === "info"), "Kunde sieht das Infomaterial, nicht den internen Reisepass", (s2.dokumente as any[]).map((d) => d.art));
    ok((s2.unterlagen as any[]).find((u) => u.art === "reisepass")?.vorhanden === true, "Unterlage „Reisepass“ gilt als vorhanden (kein erneutes Anfordern)");
    const [pass] = (await sqlPool`SELECT id FROM fiaon_global_dokumente WHERE ref = ${ref} AND art = 'reisepass' AND geloescht_am IS NULL LIMIT 1`) as any[];
    ok(await L.globalDokumentLesen(ref, pass.id, "kunde") === null && !!(await L.globalDokumentLesen(ref, pass.id, "office")), "Reisepass: für den Kunden nicht abrufbar, fürs Team schon");
    const [art] = (await sqlPool`SELECT status, intern FROM fiaon_global_schritte WHERE ref = ${ref} AND schluessel = 'articles'`) as any[];
    ok(art?.status === "in_arbeit" && /Muster/.test(String(art.intern)), "Station „articles“ in Arbeit mit internem Vermerk", art);
    const [plus] = (await sqlPool`SELECT gesellschaft_plus FROM fiaon_global_auftraege WHERE ref = ${ref}`) as any[];
    ok(plus.gesellschaft_plus?.usTelefon === "+13055550100", "US-Telefon gespeichert (+1…)", plus.gesellschaft_plus);
    const er2 = await PM.globalPrivatMandatErgaenzen("FIAON-GIBTS-NICHT", { usTelefon: "+1 305 555 0100" }, agent);
    ok(!er2.ok, "Ergänzen nur für vorhandene Privatmandate");
    // Verträge: kein Vertrag „Ihr Auftrag“ (es wurde nichts unterschrieben).
    ok(((z1.akte?.vertraege ?? []) as any[]).length === 0, "keine Vertragszeile");
    console.log(`  (Musterdaten bleiben in ${name} für die Sichtprüfung — ref ${ref}, Agent ${agent.id}, Konten ${kMax}/${kErika})`);
  } catch (e) {
    fehler++; console.log("  FEHLER  Teil B abgebrochen:", e instanceof Error ? e.stack : e);
  } finally {
    await sqlPool.end({ timeout: 5 }).catch(() => {});
  }
}

console.log(`\n${n} Prüfungen, ${fehler} Fehler${ROT ? " (Rotprobe — erwartet: Fehler)" : ""}.`);
process.exit(fehler ? 1 : 0);
