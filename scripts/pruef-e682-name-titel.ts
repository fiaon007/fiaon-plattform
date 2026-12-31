/**
 * E-682 (31.12.2026) — Prüfstand: Titel im Namen landen nie als Nachname im Vertrag, und der Kunde bestätigt einen fraglichen Namen.
 *
 *   A  REIN: Erkennung, alle Trennstellen, Prüfung der Angaben, Sperre der Unterschrift, Prüfsumme, Vorführung (ohne Datenbank, ohne Netz)
 *      sh 10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-e682-name-titel.ts
 *   B  dazu mit DATABASE_URL auf eine Wegwerf-Kopie (127.0.0.1, Name mit „pruefstand“): anlegen, speichern, unterschreiben über die echten Wege
 *
 * Verschickt nichts. Repo öffentlich: nur erfundene Menschen.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
process.env.DATABASE_URL ||= "postgresql://pruef@127.0.0.1:9/keine";
for (const k of ["BREVO_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "GMAIL_SERVICE_ACCOUNT_JSON", "GOOGLE_SA_KEY"]) if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt.`); process.exit(3); }
if (String(process.env.CRONS ?? "").toLowerCase() !== "aus") { console.error("ABBRUCH: bitte mit CRONS=aus starten."); process.exit(3); }
process.env.GLOBAL_VERKAUF ??= '{"an":true,"buerginRegister":"PRUEF682X","buerginAktiv":true,"kursUsdJeEur":1.0711,"kursDatum":"2026-12-29","team":[],"tagesGrenze":25}';

let gut = 0, schlecht = 0;
const ok = (b: unknown, t: string, d?: unknown) => { if (b) gut++; else { schlecht++; console.log("FEHLT:", t, d === undefined ? "" : JSON.stringify(d)); } };
const gleich = (ist: unknown, soll: unknown, t: string) => ok(JSON.stringify(ist) === JSON.stringify(soll), `${t} — ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`);
const lies = (p: string) => readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", p), "utf8");

const N = await import("../shared/fiaon-namen-titel");
const S = await import("../shared/fiaon-lead-selbst-pruefung");
const T = await import("../shared/fiaon-global-lead-texte");
const K = await import("../shared/fiaon-global-angebot-kapital-c");
const ST = await import("../shared/fiaon-pruef-stand");
const OF = await import("../shared/fiaon-global-angebot-office");
const VK = await import("../shared/fiaon-global-verkauf");
const { nameTeilen } = await import("../server/lib/fiaon-name");

// ── 1. Erkennung ────────────────────────────────────────────────────────────
const TITEL = ["Dipl.-Ing", "Dipl.-Ing.", "Dipl. Ing.", "Dipl.Ing", "DIPL.-ING.", "dipl.-ing. (FH)", "Dipl.-Kfm.", "Dipl.-Betriebswirt", "Dr.", "Dr", "Dr. med.", "Dr.-Ing.", "Dr. rer. nat.", "Prof.", "Prof. Dr.", "Univ.-Prof. Dr.", "Mag.", "Mag. (FH)", "Mag. iur.", "Mag. phil.", "Mag. rer. soc. oec.", "Ing.", "M.B.A.", "MSc", "M.Sc.", "BSc", "B.Sc.", "LL.M.", "PhD", "DDr."];
for (const t of TITEL) {
  gleich(S.selbstNameTeilen(`Max Mustermann ${t}`), { vorname: "Max", nachname: "Mustermann" }, `hinten „${t}“`);
  gleich(S.selbstNameTeilen(`Max Mustermann, ${t}`), { vorname: "Max", nachname: "Mustermann" }, `hinten mit Komma „${t}“`);
  ok(N.titelStufe(t) === "titel", `„${t}“ allein ist nur ein Titel`, N.titelStufe(t));
}
for (const t of ["Dipl.-Ing.", "Dr.", "Dr. med.", "Prof. Dr.", "Mag.", "Ing.", "DI", "DDr.", "Herr", "Frau Dr."].filter((x) => x !== "DI")) gleich(S.selbstNameTeilen(`${t} Max Mustermann`), { vorname: "Max", nachname: "Mustermann" }, `vorn „${t}“`);
gleich(S.selbstNameTeilen("Dr. Max Mustermann, MBA"), { vorname: "Max", nachname: "Mustermann" }, "vorn und hinten");
gleich(S.selbstNameTeilen("max mustermann dipl.-ing"), { vorname: "Max", nachname: "Mustermann" }, "klein getippt, Titel hinten");
gleich(S.selbstNameTeilen("MAX MUSTERMANN MBA"), { vorname: "Max", nachname: "Mustermann" }, "groß getippt, MBA hinten");
gleich(S.selbstNameTeilen("Anna Lena Musterfrau MSc"), { vorname: "Anna Lena", nachname: "Musterfrau" }, "zwei Vornamen");
gleich(S.selbstNameTeilen("Anna-Lena von Musterberg"), { vorname: "Anna-Lena von", nachname: "Musterberg" }, "ohne Titel wie bisher");
for (const x of ["Dipl.-Ing.", "Dr. Mustermann", "Prof. Dr.", "Max", ""]) gleich(S.selbstNameTeilen(x), null, `„${x}“: kein ganzer Name, keine Seite`);
// Zwei Wörter und „MBA“: könnte ein Name sein. Die Seite entsteht, aber der Mensch bestätigt seinen Namen, bevor er unterschreibt.
ok(N.titelStufe(S.selbstNameTeilen("Mustermann MBA")?.nachname) === "unsicher", "„Mustermann MBA“: der Kunde bestätigt");
// Echte Namen, die wie ein Titel klingen, bleiben ganz
for (const [name, nach] of [["Max Drexler", "Drexler"], ["Max Magnus", "Magnus"], ["Ingrid Musterfrau", "Musterfrau"], ["Max Ingwer", "Ingwer"], ["Prosper Mustermann", "Mustermann"], ["Max Herr", "Herr"], ["Chidi Mba", "Mba"], ["Li Ma", "Ma"], ["Max Dressler", "Dressler"], ["Medina Musterfrau", "Musterfrau"], ["Max Juris", "Juris"], ["Senta Musterfrau", "Musterfrau"], ["Max Frey", "Frey"], ["Max Hrdlicka", "Hrdlicka"]] as const) gleich(S.selbstNameTeilen(name)?.nachname, nach, `echter Name „${name}“ bleibt`);
for (const x of ["Mustermann", "von Musterberg", "Drexler", "Magnus", "Müller-Lüdenscheidt", "O'Muster", "Maier", "Medina", "Prohaska", "Drost", ""]) gleich(N.titelStufe(x), "ok", `Nachname „${x}“ ist ok`);
for (const x of ["Herr", "Ing", "Mag", "Mba", "MA", "Mustermann MBA", "Dr. Mustermann", "Mustermann Dipl.-Ing."]) gleich(N.titelStufe(x), "unsicher", `Nachname „${x}“: nachfragen, nicht sperren`);

// ── 2. Die übrigen Trennstellen ─────────────────────────────────────────────
const nt = (x: string) => { const r = nameTeilen(x); return [r.vorname, r.nachname]; };
gleich(nt("Max Mustermann Dipl.-Ing."), ["Dipl.-Ing. Max", "Mustermann"], "Kern: Titel rückt vor den Vornamen");
gleich(nt("Max Mustermann, Dipl.-Ing."), ["Dipl.-Ing. Max", "Mustermann"], "Kern: Titel hinter dem Komma ist kein Vorname");
gleich(nt("Max Mustermann MBA"), ["Max", "Mustermann"], "Kern: Grad fällt weg");
gleich(nt("Mustermann, Max"), ["Max", "Mustermann"], "Kern: Nachname, Vorname wie bisher");
gleich(nt("Axel Conrad"), ["Axel", "Conrad"], "Kern: ohne Titel wie bisher");
gleich(nt("Dr. Müller"), ["Dr.", "Müller"], "Kern: „Dr. Müller“ wie bisher");
gleich(nt("Anna van der Berg"), ["Anna", "van der Berg"], "Kern: Namenszusatz wie bisher");
gleich(nt("Dr."), ["Dr.", null], "Kern: nur ein Titel ist nie ein Nachname");
gleich(nameTeilen("Max", "Dipl.-Ing.").nachname, "Dipl.-Ing.", "Kern: mitgeschickter Nachname bleibt unangetastet");
gleich(T.nameTeilen("Max Mustermann Dipl.-Ing"), { vorname: "Max", nachname: "Mustermann" }, "Mail: Titel hinten fällt weg");
gleich(T.nameTeilen("Max Mustermann Dr."), { vorname: "Dr. Max", nachname: "Mustermann" }, "Mail: Dr. hinten rückt nach vorn");
gleich(T.nameTeilen("Dr. Max Mustermann"), { vorname: "Dr. Max", nachname: "Mustermann" }, "Mail: Dr. vorn wie bisher");
gleich(T.nameTeilen("Max"), { vorname: "Max", nachname: null }, "Mail: ein Wort wie bisher");
ok(!/Dipl|Ing/.test(T.leadAnredeZeile("Max Mustermann Dipl.-Ing", "de")) && /Mustermann|Max/.test(T.leadAnredeZeile("Max Mustermann Dipl.-Ing", "de")), "Anrede in der Mail ohne Dipl.-Ing.", T.leadAnredeZeile("Max Mustermann Dipl.-Ing", "de"));

// ── 3. Vorschlag für die Felder ─────────────────────────────────────────────
const leer = { geburtsdatum: "" };
const vor = (w: [string, string], g: [string, string] = w, geb = "") => { const r = N.namensVorschlag({ vorname: w[0], nachname: w[1] }, { vorname: g[0], nachname: g[1], ...(geb ? { geburtsdatum: geb } : leer) }); return [r.vorname, r.nachname]; };
gleich(vor(["Max Mustermann", "Dipl.-Ing"]), ["Max", "Mustermann"], "Vorschlag: aus dem falschen Bestand wird der ganze Name");
gleich(vor(["Dr. Max", "Mustermann"]), ["Max", "Mustermann"], "Vorschlag: unberührt ohne Titel");
gleich(vor(["Dr. Max", "Mustermann"], ["Max", "Mustermann"]), ["Dr. Max", "Mustermann"], "Vorschlag: selbst getippt bleibt");
gleich(vor(["Dr. Max", "Mustermann"], ["Dr. Max", "Mustermann"], "1980-01-15"), ["Dr. Max", "Mustermann"], "Vorschlag: schon übernommen bleibt");
gleich(vor(["Max", "Mustermann"]), ["Max", "Mustermann"], "Vorschlag: normaler Name bleibt");

// ── 4. Die Angaben des Kunden ───────────────────────────────────────────────
const HEUTE = "2026-12-31";
const kontakt = (vorname: string, nachname: string) => { const k = K.kapitalCKundePruefen({ art: "privat", anrede: "", vorname, nachname, email: "max@example.org", telefon: "", land: "DE" }, { nurKontakt: true }); if (!k.ok) throw new Error(k.error); return k.kunde; };
const FELDER = { geburtsdatum: "1980-01-15", strasse: "Musterweg 1", plz: "12345", ort: "Musterstadt", land: "DE" };
const pruefen = (alt: any, vorname: string, nachname: string, mehr: object = {}) => K.kapitalCAngabenPruefen(alt, { ...FELDER, vorname, nachname, ...mehr }, HEUTE) as any;
const normal = kontakt("Max", "Mustermann"), falsch = kontakt("Max Mustermann", "Dipl.-Ing");
const n1 = pruefen(normal, "Max", "Mustermann");
ok(n1.ok && !("nameWiePass" in n1.kunde), "normaler Name: keine Frage, kein neuer Schlüssel", n1);
const n2 = pruefen(normal, "Max", "Mustermann", { nameWiePass: true });
ok(n2.ok && !("nameWiePass" in n2.kunde), "normaler Name mit Haken: nichts wird gespeichert");
for (const [v, n, feld] of [["Max Mustermann", "Dipl.-Ing", "nachname"], ["Max", "Dr.", "nachname"], ["Dr.", "Mustermann", "vorname"], ["Max", "Prof. Dr.", "nachname"]] as const) { const r = pruefen(falsch, v, n, { nameWiePass: true }); ok(!r.ok && r.feld === feld && r.error === N.NAME_TEXTE.nurTitel[feld], `„${v}“ + „${n}“: auch mit Haken abgewiesen`, r); }
const f1 = pruefen(falsch, "Max", "Mustermann"); ok(!f1.ok && f1.feld === "nachname" && f1.error === N.NAME_TEXTE.neuLaden, "berichtigt ohne Haken: nachfragen", f1);
const f2 = pruefen(falsch, "Max", "Mustermann", { nameWiePass: "Max Mustermann" }); ok(!f2.ok, "ein Text statt eines Hakens zählt nicht");
const f3 = pruefen(falsch, "Max", "Mustermann", { nameWiePass: true }); ok(f3.ok && f3.kunde.nameWiePass === "Max Mustermann", "berichtigt mit Haken: gespeichert", f3);
const f4 = pruefen(f3.kunde, "Max", "Mustermann"); ok(f4.ok && f4.kunde.nameWiePass === "Max Mustermann", "unverändert noch einmal: keine zweite Frage");
const f5 = pruefen(f3.kunde, "Moritz", "Mustermann"); ok(f5.ok && !f5.kunde.nameWiePass, "danach ein anderer normaler Name: alte Bestätigung gilt nicht weiter");
const i1 = pruefen(normal, "Max", "Ing"); ok(!i1.ok && i1.feld === "nachname", "Nachname „Ing“: Haken nötig");
const i2 = pruefen(normal, "Max", "Ing", { nameWiePass: true }); ok(i2.ok && i2.kunde.nameWiePass === "Max Ing", "Nachname „Ing“ mit Haken: geht, so heißen Menschen");
const i3 = pruefen(i2.kunde, "Moritz", "Ing"); ok(!i3.ok, "anderer Name mit „Ing“: neuer Haken nötig");

// ── 5. Die Unterschrift wartet auf den Namen ────────────────────────────────
const est = { an: true, kursUsdJeEur: 1.0711, kursDatum: "2026-12-29", team: [] } as any;
const par = K.kapitalCParameterAus({ ...VK.verkaufAngebotParameter(250_000, est) } as any)!;
const buergin = { name: "Muster Global LLC", bundesstaat: "Florida", registernummer: "MUSTER", anschrift: "Miami, Florida", vertreter: "Muster", funktion: "Manager" } as any;
const daten = (kunde: any, p: any = par) => ({ ref: "FIAON-IA-C000682", fassung: K.KAPITAL_C_FASSUNG, kunde, parameter: p, buergin, gueltigBis: "2027-01-13" }) as any;
const voll = (vorname: string, nachname: string, mehr: object = {}) => ({ ...n1.kunde, vorname, nachname, ...mehr });
gleich(K.kapitalCPflichtFehlen(daten(voll("Max", "Mustermann"))), [], "normaler Name: Unterschrift frei");
gleich(K.kapitalCPflichtFehlen(daten(voll("Max Mustermann", "Dipl.-Ing"))), [N.NAME_TEXTE.intern], "Titel als Nachname: Unterschrift gesperrt");
gleich(K.kapitalCPflichtFehlen(daten(voll("Max Mustermann", "Dipl.-Ing", { nameWiePass: "Max Mustermann Dipl.-Ing" }))), [N.NAME_TEXTE.intern], "ein reiner Titel lässt sich nie bestätigen");
gleich(K.kapitalCPflichtFehlen(daten(voll("Max", "Ing"))), [N.NAME_TEXTE.intern], "„Ing“ ohne Bestätigung: gesperrt");
gleich(K.kapitalCPflichtFehlen(daten(i2.kunde)), [], "„Ing“ bestätigt: frei");
ok(K.kapitalCAngabenFehlen(daten(voll("Max", "Ing"))) && !K.kapitalCAngabenFehlen(daten(i2.kunde)) && !K.kapitalCAngabenFehlen(daten(n1.kunde)), "die Seite führt nur bei offener Frage zurück zu „Person“");
ok(N.NAME_TEXTE.intern.startsWith("Auftraggeber:"), "die Kundensicht erkennt den Grund als „Angaben fehlen“");
const ohneSelbst = { ...par, datenVomKunden: false }; const mitAusweis = { ausweise: [{ art: "reisepass", nummer: "X1234567", gueltigBis: "2030-01-01", behoerde: "Stadt Muster" }] };
gleich(K.kapitalCPflichtFehlen(daten(voll("Max", "Ing", mitAusweis), ohneSelbst)), [], "Angaben aus dem Büro mit Ausweis: „Ing“ sperrt nicht");
gleich(K.kapitalCPflichtFehlen(daten(voll("Max", "Dr.", mitAusweis), ohneSelbst)), [N.NAME_TEXTE.internNurTitel], "Angaben aus dem Büro: nur ein Titel sperrt");
// Die Bestätigung steht in keinem Vertragstext: Prüfsumme gleich, mit und ohne
const L = await import("../server/lib/fiaon-global-angebot-kapital-c");
gleich(L.kapitalCTextHash(daten({ ...n1.kunde, nameWiePass: "Max Mustermann" })), L.kapitalCTextHash(daten(n1.kunde)), "Prüfsumme des Vertrags unverändert");
const person = (vorname: string, nachname: string) => ST.pruefGrenze({ art: "phasen", person: false, handy: false, vorhaben: false, zahlen: false, gesellschaft: false, leistungen: false, gesamt: false }, { person: { vorname, nachname, geboren: "15.01.1980", geburtsort: "", staatsangehoerigkeit: "", strasse: "", plz: "", ort: "", land: "DE" } });
ok(person("Max", "Mustermann") === "anschrift" && person("Max Mustermann", "Dipl.-Ing") === "person", "Wiedereinstieg: mit einem Titel als Nachname zurück zu „Person“");

// ── 6. Büro und Honorarrechner ──────────────────────────────────────────────
const buero = (vorname: string, nachname: string) => OF.officeAngebotEingabeLesen({ vonUsd: 100000, bisUsd: 500000, gewaehltUsd: 250000, anrede: "Herr", vorname, nachname, email: "max@example.org", land: "DE" }, 750_000) as any;
ok(buero("Max", "Mustermann").ok && buero("Max", "Ing").ok, "Büro: normale Namen gehen", buero("Max", "Mustermann"));
ok(buero("Max Mustermann", "Dipl.-Ing.").feld === "nachname" && buero("Dr.", "Mustermann").feld === "vorname", "Büro: nur ein Titel geht nicht");
const rechner = (vorname: string, nachname: string) => VK.verkaufEingabeLesen({ sprache: "de", interessen: [VK.VERKAUF_INTERESSEN[0]], usd: 250_000, land: "DE", anrede: "Herr", vorname, nachname, email: "max@example.org", telefon: "+49 151 12345678" }) as any;
ok(rechner("Max", "Mustermann").ok, "Rechner: normaler Name geht", rechner("Max", "Mustermann"));
ok(rechner("Max Mustermann", "Dr.").feld === "nachname" && /surname/.test(rechner("Max Mustermann", "Dr.").errorEn) && rechner("Dr.", "Mustermann").feld === "vorname", "Rechner: nur ein Titel geht nicht (DE und EN)");

// ── 7. Der ganze Weg an der Vorführung (derselbe Code wie beim Kunden, ohne Datenbank) ──
const V = await import("../server/lib/fiaon-pruef-vorfuehrung");
let stand: any = { lead: { vorname: "Max Mustermann", nachname: "Dipl.-Ing", email: "max@example.org", telefon: "0151 12340009", land: "DE" }, usd: 250000, daten: {} };
const ruf = async (was: string, eingabe: any = {}) => { const r = await V.vorfuehrungSchritt(was, { stand, eingabe }, { ip: "10.6.8.2", userAgent: "pruef" } as any); if ((r.body as any).stand) stand = (r.body as any).stand; return r as { status: number; body: any }; };
const s0 = await ruf("sicht"); ok(s0.body.sicht?.angaben?.nameFrage === true && s0.body.sicht.angaben.fehlen === true, "Vorführung: Die Seite fragt nach dem Namen", s0.body.sicht?.angaben);
const v1 = await ruf("kapital-angaben", { ...FELDER, vorname: "Max", nachname: "Mustermann" }); ok(v1.status === 400 && v1.body.feld === "nachname", "Vorführung: ohne Haken kein Weiter", v1.body);
const v2 = await ruf("kapital-angaben", { ...FELDER, vorname: "Max", nachname: "Mustermann", nameWiePass: true });
ok(v2.status === 200 && v2.body.angaben.fehlen === false && !v2.body.angaben.nameFrage && v2.body.angaben.nameBestaetigt === true, "Vorführung: mit Haken weiter, danach keine Frage mehr", v2.body.angaben);
ok((await ruf("pruef-phase", { phase: "person" })).status === 200, "Vorführung: Person geprüft");
stand = { lead: { vorname: "Max", nachname: "Mustermann", email: "max@example.org", telefon: "", land: "DE" }, usd: 250000, daten: {} };
const a0 = (await ruf("sicht")).body.sicht.angaben; ok(!("nameFrage" in a0) && !("nameBestaetigt" in a0), "normaler Name: Antwort ohne neue Schlüssel");

// ── 8. Quelltext: beide Seiten fragen, beide schicken den Haken mit ──────────
for (const p of ["client/src/pages/business-pruefung-phasen.tsx", "client/src/pages/business-angebot-kapital-c.tsx"]) { const q = lies(p); ok(/nameWiePass: nameOk/.test(q) && /namensVorschlag\(/.test(q) && /NAME_TEXTE\.frage/.test(q), `${p}: Vorschlag, Haken und Übergabe`); }
{
  const kapC = lies("server/lib/fiaon-global-angebot-kapital-c.ts");
  ok(/vertragsNamePruefen\(k\.kunde\)\.nurTitel\) return nein\(NAME_TEXTE\.internNurTitel\)/.test(kapC), "Riegel beim Anlegen");
  ok(/titelTrennen\(name\)\.kern \|\| name/.test(lies("server/lib/fiaon-global-termin.ts")) && /titelTrennen\(name\)/.test(lies("server/lib/fiaon-radar.ts")), "Termin und Radar nutzen dieselbe Erkennung");
}

// ── B. Mit Wegwerf-Datenbank: die echten Wege ───────────────────────────────
if (/@127\.0\.0\.1[:/].*pruefstand/.test(process.env.DATABASE_URL ?? "")) {
  const { sqlPool } = await import("../server/lib/db-pool");
  const kunde = { art: "privat", anrede: "", vorname: "Max Mustermann", nachname: "Dipl.-Ing", email: "e682@example.org", telefon: "+4915112340682", land: "DE" };
  const nein = await L.kapitalCAnlegen({ kunde, buergin, parameter: VK.verkaufAngebotParameter(250_000, est) }, "Prüfstand"); ok(!nein.ok && nein.error === N.NAME_TEXTE.internNurTitel, "B: anlegen mit einem Titel als Nachname geht nicht", nein);
  const an = await L.kapitalCAnlegen({ kunde: { ...kunde, vorname: "Max", nachname: "Mustermann" }, buergin, parameter: VK.verkaufAngebotParameter(250_000, est) }, "Prüfstand"); ok(an.ok, "B: anlegen mit normalem Namen", an);
  if (an.ok) {
    const token = new URL(an.link).pathname.split("/").pop()!; const kontext = { ip: `10.6.82.${Date.now() % 250}`, userAgent: "pruef", leitung: false } as any;
    const lesen = async () => (await sqlPool`SELECT status, kunde FROM fiaon_global_angebote WHERE id = ${an.id}`)[0];
    // Bestand vor E-682: So kam der Titel in die Datenbank, samt schon eingetragener Anschrift.
    await sqlPool`UPDATE fiaon_global_angebote SET kunde = kunde || ${JSON.stringify({ vorname: "Max Mustermann", nachname: "Dipl.-Ing", ...FELDER })}::text::jsonb WHERE id = ${an.id}`;
    const { angebotAnnehmen, angebotLesen } = await import("../server/lib/fiaon-global-angebot");
    const annahme = () => angebotAnnehmen(token, { bestaetigt: true, textHash: "x" }, kontext);
    const zeile = async () => (await angebotLesen({ id: an.id }))!;
    const zeigtNamen = async () => JSON.stringify((L.kapitalCListenEintrag(await zeile(), { heute: HEUTE, aufrufe: null }) as any).fehlt ?? []).includes(N.NAME_TEXTE.intern);
    ok((await annahme()).status !== 404 && (await zeigtNamen()), "B: Die Leitung sieht den Hinweis, solange das Angebot offen ist");
    const b0 = await annahme(); ok(b0.status === 409 && (b0.body as any).code === "PFLICHTFELDER", "B: Unterschrift unter einen Titel wird abgewiesen", b0);
    const b1 = await L.kapitalCAngabenSpeichern(token, { ...FELDER, vorname: "Max", nachname: "Mustermann" }, kontext); ok(b1.status === 400 && (b1.body as any).feld === "nachname", "B: speichern ohne Haken geht nicht", b1.body);
    const b2 = await L.kapitalCAngabenSpeichern(token, { ...FELDER, vorname: "Max", nachname: "Mustermann", nameWiePass: true }, kontext); ok(b2.status === 200, "B: speichern mit Haken", b2.body);
    const z = await lesen(); ok(z.kunde.nachname === "Mustermann" && z.kunde.vorname === "Max" && z.kunde.nameWiePass === "Max Mustermann" && z.status === "offen", "B: richtig gespeichert", z);
    const b3 = await annahme(); ok(b3.status !== 200 && (b3.body as any).code !== "PFLICHTFELDER" && !K.kapitalCPflichtFehlen(L.kapitalCDatenAus(await zeile())).length, "B: danach hält der Name die Unterschrift nicht mehr auf", b3);
    // Unterschrieben mit einem Titel als Nachname (Bestand): bleibt lesbar, wie es unterschrieben wurde — kein neuer Hinweis, kein Ändern.
    await sqlPool`UPDATE fiaon_global_angebote SET status = 'eingereicht', kunde = (kunde - 'nameWiePass') || ${JSON.stringify({ vorname: "Max Mustermann", nachname: "Dipl.-Ing" })}::text::jsonb WHERE id = ${an.id}`;
    const d = L.kapitalCDatenAus(await zeile()); ok(d.kunde.nachname === "Dipl.-Ing" && K.kapitalCRumpfHtml(d, null).includes("Max Mustermann Dipl.-Ing"), "B: unterschriebener Vertrag steht wörtlich so da");
    ok(!(await zeigtNamen()) && /Angaben vom Kunden eingetragen/.test((L.kapitalCListenEintrag(await zeile(), { heute: HEUTE, aufrufe: null }) as any).kapital.zeile), "B: unterschriebener Vertrag: kein neuer Hinweis in der Liste");
    ok((await L.kapitalCAngabenSpeichern(token, { ...FELDER, vorname: "Max", nachname: "Mustermann", nameWiePass: true }, kontext)).status === 409 && (await lesen()).kunde.nachname === "Dipl.-Ing", "B: unterschriebener Vertrag lässt sich über die Seite nicht ändern");
  }
}
console.log(`E-682: ${gut} gut, ${schlecht} offen`); process.exit(schlecht ? 1 : 0);
