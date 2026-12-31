/**
 * E-672 — Prüfstand: abgebrochen und genau dort weitermachen. Sendet nichts, nur erfundene Menschen.
 * DATABASE_URL=postgres://ohne/ohne node_modules/.bin/tsx scripts/pruef-e672-weitermachen.ts    Regeln und Mailtexte
 * … mit DATABASE_URL auf 127.0.0.1                                          dazu Speichern, Wiedereinstieg, Anzeige, Aufgabe, Mail (Gmail nachgestellt)
 * … --saat <datei>                                                          legt zwei Seiten für den Browser-Durchlauf an (scripts/pruef-e672-browser.mjs)
 * PRUEF_HTML=<ordner>                                                       legt die Mails als HTML ab
 */
import * as S from "../shared/fiaon-pruef-stand";
import { writeFileSync, mkdirSync } from "fs";
let gut = 0, schlecht = 0;
const ok = (b: unknown, t: string) => { if (b) gut++; else { schlecht++; console.log("FEHLT:", t); } };
const V = S.ABBRUCH_VORGABE, saat = process.argv.indexOf("--saat") > 0 ? process.argv[process.argv.indexOf("--saat") + 1] : null;
const leer: S.PruefLage = { art: "phasen", person: false, handy: false, vorhaben: false, zahlen: false, gesellschaft: false, leistungen: false, gesamt: false };
const person = { vorname: "Max", nachname: "Mustermann", geboren: "14.03.1988", geburtsort: "", staatsangehoerigkeit: "", strasse: "", plz: "", ort: "", land: "DE" as const };

if (!saat) {
  // ── 1. Der Wiedereinstieg: jede Kombination aus Lage und gespeichertem Schritt ──
  let faelle = 0, falsch = 0;
  for (const art of ["phasen", "seite"] as const) for (let m = 0; m < 128; m++) for (const g of [null, ...S.PRUEF_SCHRITTE]) for (const e of [{}, { person }, { person, art: "neu" as const, staat: "florida", llc: { wunsch: "MUSTER HOLDINGS", alternative1: "", alternative2: "" } }]) {
    const l: S.PruefLage = { art, person: !!(m & 1), handy: !!(m & 2), vorhaben: !!(m & 4), zahlen: !!(m & 8), gesellschaft: !!(m & 16), leistungen: !!(m & 32), gesamt: !!(m & 64) };
    const st = S.pruefStelle(g, l, e), weg = S.PRUEF_WEG[art], grenze = S.pruefGrenze(l, e); faelle++;
    if (st !== null && (!weg.includes(st) || weg.indexOf(st) > weg.indexOf(grenze))) falsch++; // nie hinter dem ersten offenen Pflichtschritt
    const vorn = !!g && g !== "start" && weg.includes(g) && weg.indexOf(g) < weg.indexOf(grenze), geaendert = (g === "person" || g === "anschrift") && "person" in e || g === "gesellschaft" && !l.gesellschaft && "art" in e;
    if (vorn && st !== (geaendert ? g : grenze)) falsch++; // nur zurückgeblättert: dort weiter, wo etwas fehlt; etwas geändert: genau dort
    if (st === "unterschrift" && art === "phasen" && !(l.person && l.vorhaben && l.zahlen && l.gesellschaft && l.leistungen && l.gesamt)) falsch++;
  }
  ok(!falsch, `${faelle} Kombinationen: nie zu weit vorn, nie unnötig zurück (${falsch} falsch)`);
  { const voll: S.PruefLage = { art: "phasen", person: true, handy: true, vorhaben: true, zahlen: true, gesellschaft: true, leistungen: true, gesamt: true, vertrag: { art: "neu", staat: "florida" } }, st = (g: S.PruefSchritt, e: S.PruefEntwurf) => S.pruefStelle(g, voll, e);
    ok(st("kapital", {}) === "unterschrift" && st("kapital", { jahre: 10 }) === "unterschrift" && st("kapital", { usd: 300_000 }) === "kapital", "nur zurückgeblättert: Unterschrift; Summe geändert: Kapital");
    ok(st("gesellschaft", { art: "neu", staat: "florida" }) === "unterschrift" && st("gesellschaft", { art: "neu", staat: "wyoming" }) === "gesellschaft" && st("gesellschaft", { art: "bestand", staat: "florida" }) === "gesellschaft", "anderer Bundesstaat gewählt, noch nicht geprüft: genau dort"); }
  ok(S.pruefStelle(null, leer, {}) === null, "noch nichts begonnen: Startseite");
  ok(S.pruefStelle(null, { ...leer, person: true }, {}) === null, "nur die Daten aus dem Formular: zählt nicht als begonnen");
  ok(S.pruefStelle("anschrift", leer, { person }) === "anschrift" && S.pruefStelle("anschrift", leer, { person: { ...person, geboren: "14.03" } }) === "person", "halbes Geburtsdatum: zurück zur Person");
  ok(S.pruefFehlt("kapital", "phasen").join() === "Kapital und Laufzeit,Unterschrift" && S.pruefFehlt("person", "seite").length === 3, "was noch fehlt, in Worten");
  // ── 2. Was die Seite schickt, wird gesäubert ──
  const roh = S.pruefEntwurfAus({ person: { ...person, vorname: "<b>Max</b>", geboren: "1988-03-14", land: "XX", passwort: "geheim" }, code: "123456", unterschrift: "data:image/png", sofort: true, vorhaben: { branche: "gibt-es-nicht", zwecke: ["x", 5] }, usd: "250000", jahre: 7.5, staat: "texas", ft: true, karte: 1 });
  ok(roh.person?.geboren === "14.03.1988" && roh.person.land === "DE" && !/[<>]/.test(roh.person.vorname) && !("passwort" in (roh.person as object)), "Person gesäubert, Datum einheitlich");
  ok(!("code" in roh) && !("unterschrift" in roh) && !("sofort" in roh), "SMS-Code, Unterschrift und „sofort beginnen“ werden nie gespeichert");
  ok(roh.vorhaben?.branche === "" && !roh.vorhaben.zwecke.length && roh.usd === undefined && roh.jahre === undefined && roh.staat === undefined && roh.karte === undefined && roh.ft === true, "unbekannte Werte fallen weg");
  ok(Object.keys(S.pruefEntwurfAus(null)).length === 0 && Object.keys(S.pruefEntwurfAus([1])).length === 0, "Unsinn ergibt nichts");
  // ── 3. Wann ist es ein Abbruch? ──
  const T0 = new Date("2027-01-12T11:00:00Z"), nach = (min: number) => new Date(T0.getTime() + min * 60_000), um = (min: number, x: Partial<Parameters<typeof S.abbruchWahl>[0]> = {}) => S.abbruchWahl({ jetzt: nach(min), schritt: "zahlen", zuletzt: T0, verlassen: true, stunde: 12, tag: "2027-01-12", gesendet: [], ...x });
  ok("warten" in um(V.verlassenMin - 1) && "art" in um(V.verlassenMin), `Seite verlassen: nach ${V.verlassenMin} Minuten`);
  ok("warten" in um(V.stillMin - 1, { verlassen: false }) && "art" in um(V.stillMin, { verlassen: false }), `Seite offen, nichts bewegt sich: nach ${V.stillMin} Minuten`);
  ok("warten" in um(V.startMin - 1, { schritt: "start" }) && "art" in um(V.startMin, { schritt: "start" }), "nur angesehen: erst nach einer Stunde");
  ok("warten" in um(V.spaetestensStd * 60 + 1), "nach 24 Stunden übernimmt die tägliche Erinnerung");
  ok("art" in um(20, { stunde: 23 }) && "warten" in um(60, { stunde: 23 }) && "art" in um(60, { stunde: 8 }), "abends nur direkt nach dem Besuch, sonst Nachtruhe");
  const g = (art: string, minVor: number, tag = "2027-01-12") => ({ art, tag, am: new Date(T0.getTime() - minVor * 60_000).toISOString() });
  ok("warten" in um(10, { gesendet: [g("abbruch_zahlen", 300)] }) && "art" in um(10, { gesendet: [g("abbruch_vorhaben", 300)] }), "nie zweimal zum selben Schritt, zum nächsten schon");
  ok("warten" in um(10, { gesendet: [g("abbruch_vorhaben", 20)] }), "Abstand zur letzten Mail");
  ok("warten" in um(10, { gesendet: [g("tag2", 400), g("abbruch_vorhaben", 200)] }), "höchstens zwei am Tag");
  ok("art" in um(10, { gesendet: [g("abbruch_zahlen", 3 * 1440, "2027-01-09")] }) && "warten" in um(10, { gesendet: [g("abbruch_zahlen", 3 * 1440, "2027-01-09"), g("abbruch_zahlen", 6 * 1440, "2027-01-06")] }), "kommt er Tage später wieder: noch einmal, dann Schluss");
  ok(S.istMeldung({ jetzt: nach(V.meldenMin), schritt: "unterschrift", zuletzt: T0, verlassen: true }) && !S.istMeldung({ jetzt: nach(V.meldenMin), schritt: "zahlen", zuletzt: T0, verlassen: true }) && !S.istMeldung({ jetzt: nach(90), schritt: "start", zuletzt: T0, verlassen: true }), "Team: vor der Unterschrift sofort, sonst mit dem Abbruch, nur Ansehen nie");
}
// ── 4. Jede Mail an der Wortwand ──
const LP = await import("../server/lib/fiaon-global-lead-post"), SP = await import("../server/lib/fiaon-lead-selbst-pruefung"), wohin = process.env.PRUEF_HTML;
if (!saat) {
  if (wohin) mkdirSync(wohin, { recursive: true });
  const { erinnerungMail, ERINNERUNG_ARTEN } = await import("../shared/fiaon-pruef-erinnerung"), betreffe = new Map<string, string>();
  for (const schritt of S.PRUEF_SCHRITTE) for (const art of ["phasen", "seite"] as const) for (const wer of [null, "Daniel Hafner"]) {
    if (art === "seite" && schritt !== "start" && !S.PRUEF_WEG.seite.includes(schritt)) continue;
    const m = S.abbruchMail({ jetzt: new Date("2027-01-06T13:00:00Z"), anredeName: "Herr Mustermann", schritt, art, link: "https://fiaon.com/business/pruefung/FIAON-IA-MUSTER.0.muster?weiter=1&e=abbruch_" + schritt, bisText: "Montag, 11. Januar", terminLink: wer ? null : "https://fiaon.com/g/Muster0001", vorgang: "FIAON-IA-MUSTER", ansprechperson: wer });
    const funde = await LP.leadMailPruefen(SP.selbstMailAlsLeadMail(m)); ok(!funde.length, `${schritt}/${art}: Wand: ${funde.join("; ")}`);
    const wort = m.text.match(/.{0,30}(?:unverbindlich|kostenlos|keine Zusage|letzte Chance|Angebot|—|bis zu\b|undefined|\bnull\b).{0,20}/i)?.[0]; ok(!wort, `${schritt}/${art}: gesperrte Wörter: ${wort}`); ok(m.betreff.length <= 45, `${schritt}: Betreff kurz genug (${m.betreff.length})`);
    ok(!betreffe.has(m.betreff) || betreffe.get(m.betreff) === schritt, `${schritt}: Betreff gibt es schon`); betreffe.set(m.betreff, schritt);
    if (wohin && !wer) writeFileSync(`${wohin}/abbruch-${schritt}${art === "seite" ? "-seite" : ""}.html`, (await SP.selbstMailHtml(m, { signaturHtml: "<p>Justin Schwarzott</p>", signaturText: "Justin Schwarzott" }, "Sie bekommen diese Nachricht, weil Sie Ihre Prüfung bei FIAON Global geöffnet haben.") as any).html ?? "");
  }
  ok(betreffe.size === S.PRUEF_SCHRITTE.length, `elf Schritte, elf Betreffe (${betreffe.size})`);
  // Die freigegebenen Texte der täglichen Erinnerung bleiben, die neuen Schritte haben ihre eigene Bezeichnung.
  for (const a of ERINNERUNG_ARTEN) for (const schritt of S.PRUEF_SCHRITTE) { const m = erinnerungMail(a, { jetzt: new Date("2027-01-06T13:00:00Z"), anredeName: "Herr Mustermann", schritt, link: "https://fiaon.com/business/pruefung/FIAON-IA-MUSTER.0.muster?weiter=1", bisText: "Montag, 11. Januar", terminLink: null, vorgang: "FIAON-IA-MUSTER", ansprechperson: null }); const f = await LP.leadMailPruefen(SP.selbstMailAlsLeadMail(m)); ok(!f.length && !/undefined/.test(m.text), `täglich ${a}/${schritt}: ${f.join("; ")}`); }
}
if (!/@127\.0\.0\.1[:/].*pruefstand/.test(process.env.DATABASE_URL ?? "")) { console.log(`E-672 (ohne Datenbank): ${gut} gut, ${schlecht} offen`); process.exit(schlecht ? 1 : 0); }

// ── 5. Mit Datenbank ──
if (String(process.env.CRONS).toLowerCase() !== "aus") { console.error("ABBRUCH: nur mit CRONS=aus."); process.exit(3); }
const { sqlPool: q } = await import("../server/lib/db-pool"), A = await import("../server/lib/fiaon-global-angebot"), KS = await import("../server/lib/fiaon-global-angebot-kapital-c");
const PH = await import("../server/lib/fiaon-pruef-phasen"), ST = await import("../server/lib/fiaon-pruef-stand"), E = await import("../server/lib/fiaon-pruef-erinnerung");
const { verkaufAngebotParameter } = await import("../shared/fiaon-global-verkauf");
const est = { an: true, buergin: null, kursUsdJeEur: 1.0711, kursDatum: "2026-12-29", team: [] } as any, bis = new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10), wer = "Prüfstand E-672";
const buergin = { name: "Prüf Bürgin LLC", bundesstaat: "Florida", anschrift: "1 Test St, Miami, FL 33101", registernummer: "PRUEF672", vertreter: "Pia Prüfer", funktion: "Manager" } as any;
// Alte und neue Seiten nebeneinander: Der Schalter gilt hier nur für einzeln umgestellte Seiten.
// E-692 (31.12.2026): Die Aufgabe ans Team („Jetzt anrufen“) gibt es nur noch mit dem Schalter lead_anruf_neu_an — hier gehört er zum Aufbau.
const { LEAD_TAKT_SCHLUESSEL } = await import("../shared/fiaon-lead-takt"), ANRUF_NEU = LEAD_TAKT_SCHLUESSEL.anrufNeuAn;
const { PRUEF_PHASEN_AB, PRUEF_PHASEN_SCHALTER } = await import("../shared/fiaon-pruef-phasen"), SCHALTER_VORHER = (await q`SELECT key, value FROM fiaon_settings WHERE key IN (${PRUEF_PHASEN_SCHALTER}, ${PRUEF_PHASEN_AB}, ${ANRUF_NEU})`) as any[];
const anrufNeu = async (an: boolean | null) => { an === null ? await q`DELETE FROM fiaon_settings WHERE key = ${ANRUF_NEU}` : await q`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${ANRUF_NEU}, ${an ? "1" : "0"}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`; };
await q`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${PRUEF_PHASEN_AB}, '999999999', NOW()) ON CONFLICT (key) DO UPDATE SET value = '999999999'`;
await PH.pruefPhasenSchalten(true); // E-685: in einer frischen Prüfdatenbank fehlt der Schalter ganz — ohne ihn gilt der geführte Weg für keine Seite
let lfd = 0; const K = Date.now().toString(36).slice(-5);
const seite = async (name: string, phasen: boolean) => {
  const email = `e672-${K}-${++lfd}@beispiel.example`;
  const e = await KS.kapitalCAnlegen({ kunde: { art: "privat", anrede: "", vorname: "Mara", nachname: name, email, telefon: `+49151${Math.floor(1e7 + Math.random() * 8.9e7)}`, land: "DE" }, buergin, parameter: { ...verkaufAngebotParameter(250_000, est), ...(phasen ? { rahmenWahl: { minUsd: 50_000, maxUsd: 550_000, schrittUsd: 10_000, gewaehltUsd: 250_000, staffel: "E-505" } } : {}) }, gueltigBis: bis, personId: null } as any, wer) as any;
  if (!e.ok) { console.log("ABBRUCH: Seite nicht angelegt:", e.error); process.exit(1); }
  if (phasen) await PH.pruefPhasenAuch([e.id], wer);
  return { id: Number(e.id), ref: String(e.ref), email, token: A.angebotTokenErzeugen(e.ref, bis) };
};
if (saat) {
  const f = await seite("Durchlauf", true), a = await seite("Altseite", false);
  const { signAgentToken } = await import("../server/routes/fiaon-agent"), [ag] = (await q`SELECT id, COALESCE(session_epoch, 0) AS epoch FROM fiaon_agents WHERE active ORDER BY id LIMIT 1`.catch(() => q`SELECT id, 0 AS epoch FROM fiaon_agents ORDER BY id LIMIT 1`)) as any[];
  // Eine Karte im Raum Firmen mit derselben E-Mail — für die Anzeige „So weit ist der Kunde“ im Office.
  const [fi] = (await q`INSERT INTO fiaon_firmen_leads (firma, ansprechpartner, email, quelle, status, zustaendig_agent_id) VALUES (${`E672 Durchlauf ${K}`}, 'Mara Durchlauf', ${f.email}, 'pruefstand', 'in_arbeit', ${ag?.id ?? null}) RETURNING id`) as any[];
  writeFileSync(saat, JSON.stringify({ firma: Number(fi.id), agent: Number(ag?.id ?? 0), team: ag ? signAgentToken(Number(ag.id), Number(ag.epoch)) : null, phasen: { ...f, pfad: `/business/pruefung/${f.token}` }, seite: { ...a, pfad: `/business/angebot/${a.token}` } }));
  console.log(`Saat: ${f.ref} (geführt), ${a.ref} (alles auf einer Seite)`); process.exit(0);
}
const post: any[] = []; let antwortDa = false;
LP.leadPostGmailSetzen({ senden: async (p: string, i: any) => { post.push({ p, ...i }); return { id: `n${Date.now()}${post.length}`, threadId: `t${Date.now()}${post.length}` }; }, schonGeschrieben: async () => false, gesendetSuchen: async () => null, suchen: async () => (antwortDa ? [{ id: "a1", am: new Date().toISOString() }] : []), absender: async () => ({ name: "Justin Schwarzott", signaturHtml: "<p>Justin</p>", signaturText: "Justin" }) } as any);
const kunde = { ip: "203.0.113.7", userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1", kopf: {} as any, sitzung: null, leitung: false } as any, team = { ...kunde, sitzung: { grund: "mitarbeiter", agentId: 8 } }, kontext = { ip: "203.0.113.7", userAgent: kunde.userAgent, leitung: false } as any;
const zeile = async (x: { id: number }) => (await A.angebotLesen({ id: x.id }))!, sicht = async (x: { id: number; token: string }) => ((await KS.kapitalCKundenSicht(x.token, await zeile(x), { phasen: undefined } as any)) as any).body, stand = async (id: number) => ((await q`SELECT * FROM fiaon_pruef_stand WHERE angebot_id = ${id}`) as any[])[0];
const hoch = async (x: { id: number }) => ((await q`SELECT updated_at, status, parameter::text AS p FROM fiaon_global_angebote WHERE id = ${x.id}`) as any[])[0];
// E-685: die Spalten der Lead-Post (z. B. abgemeldet_am) legt der Server beim ersten Lauf an — auf einer frischen Prüfdatenbank tut es der Prüfstand.
await LP.leadPostSchema();
await ST.standSchema(); await ST.abbruchSchalten(false); await ST.abbruchNichtSetzen([]); await q`DELETE FROM fiaon_pruef_stand`;

// 5a. Speichern: je Abschnitt gewinnt der neueste, nichts am Vertrag ändert sich
const a = await seite("Kunde", true), vorher = await hoch(a);
ok((await sicht(a)).stand?.stelle === null && (await sicht(a)).stand?.da === false, "frische Seite: Start");
const S1 = (x: any, k = kunde) => ST.standSpeichern(a.token, { tab: "tab-1", art: "phasen", ...x }, k);
ok((await S1({ nr: 1, schritt: "person", entwurf: { person: { ...person, geboren: "14.0" } } })).ok, "halb getippt wird gespeichert");
ok((await sicht(a)).stand.stelle === "person" && (await sicht(a)).stand.entwurf.person.geboren === "14.0", "und kommt genauso zurück");
await S1({ nr: 3, schritt: "anschrift", entwurf: { person: { ...person, strasse: "Muster" } } }); await S1({ nr: 2, schritt: "person", entwurf: { person: { ...person, strasse: "ALT" } } });
ok((await sicht(a)).stand.stelle === "anschrift" && (await sicht(a)).stand.entwurf.person.strasse === "Muster", "eine verspätete Meldung überschreibt nichts");
await S1({ tab: "tab-2", nr: 1, schritt: "anschrift", entwurf: { person: { ...person, strasse: "Musterweg 5", plz: "80331", ort: "München" } } });
ok((await sicht(a)).stand.entwurf.person.ort === "München", "zweites Gerät schreibt weiter, das erste sieht es");
ok(!(await S1({ nr: 9, schritt: "kapital", leitung: 1 }, { ...kunde, leitung: true })).ok && (await stand(a.id)).schritt === "anschrift", "die Leitung ändert nichts");
{ const vor = (await stand(a.id)).zuletzt_am; await S1({ tab: "team", nr: 1, schritt: "anschrift", entwurf: { person: { ...person, strasse: "Musterweg 6", plz: "80331", ort: "München" } } }, team); const n = await stand(a.id); ok(new Date(n.zuletzt_am).getTime() === new Date(vor).getTime() && (await sicht(a)).stand.entwurf.person.strasse === "Musterweg 6", "das Team schreibt mit, zählt aber nie als Besuch"); }
ok(!(await S1({ nr: 10, falle: "x", schritt: "zahlen" })).ok && !(await S1({ nr: 11 })).ok && !(await ST.standSpeichern("FIAON-IA-FALSCH.1.x", { tab: "t", nr: 1, schritt: "person" }, kunde)).ok, "Automaten, leere und fremde Meldungen werden abgewiesen");
ok(!(await S1({ tab: "gross", nr: 1, entwurf: { person } }, { ...kunde, userAgent: "curl/8.1" })).ok, "ein Automat speichert nichts");
{ const n = await hoch(a); ok(new Date(n.updated_at).getTime() === new Date(vorher.updated_at).getTime() && n.p === vorher.p, "Vertrag und Prüfsumme bleiben unberührt"); }

// 5b. Der ganze Weg: Nach jeder Phase steht der nächste Schritt, auch wenn die Seite nichts mehr schickt
const llc = { wunsch: "PRUEFWEG HOLDINGS", alternative1: "", alternative2: "" };
const an = await KS.kapitalCAngabenSpeichern(a.token, { vorname: "Mara", nachname: "Kunde", geburtsdatum: "1988-03-14", geburtsort: "", staatsangehoerigkeit: "", strasse: "Musterweg 5", plz: "80331", ort: "München", land: "DE" }, kontext); ok(an.status === 200, `Angaben übernommen (${an.status})`); await ST.standAngabenFertig(a.token);
ok(!(await stand(a.id)).entwurf.person, "die Angaben stehen am Vertrag, nicht mehr im Entwurf");
const schritte: [any, S.PruefSchritt][] = [[{ phase: "person" }, "handy"], [{ phase: "handy-ohne" }, "vorhaben"], [{ phase: "vorhaben", branche: "", zwecke: [] }, "vorhaben"]];
const { PRUEF_BRANCHEN: B, PRUEF_ZWECKE: Z, PRUEF_UMSATZ: U, PRUEF_EINKOMMEN: EI } = await import("../shared/fiaon-pruef-phasen");
schritte.push([{ phase: "vorhaben", branche: B[0].wert, zwecke: [Z[0].wert] }, "zahlen"], [{ phase: "zahlen", umsatz: U[1].wert, einkommen: EI[1].wert, kredite: false, rateEur: "", restEur: "" }, "gesellschaft"], [{ phase: "gesellschaft", art: "neu", llc, bundesstaat: "wyoming" }, "leistungen"], [{ phase: "leistungen", karte: true }, "kapital"], [{ phase: "gesamt", laufzeitJahre: 10, llc }, "unterschrift"]);
for (const [body, soll] of schritte) { const r = await PH.pruefPhase(a.token, body, kontext), s = (await sicht(a)).stand; ok(s.stelle === soll, `nach „${body.phase}“ (${r.status}) steht der Kunde bei „${soll}“: ${s.stelle}`); }
{ const s = (await sicht(a)).stand; ok(s.entwurf.llc?.wunsch === llc.wunsch && s.entwurf.staat === "wyoming" && s.entwurf.jahre === 10, "Wunschname, Bundesstaat und Laufzeit bleiben bis zur Unterschrift gespeichert"); }
await S1({ tab: "tab-3", nr: 1, schritt: "vorhaben" }); ok((await sicht(a)).stand.stelle === "unterschrift", "nur zurückgeblättert: wieder an der Unterschrift");
await S1({ tab: "tab-3b", nr: 1, schritt: "vorhaben", entwurf: { vorhaben: { branche: B[1].wert, zwecke: [Z[1].wert] } } }); ok((await sicht(a)).stand.stelle === "vorhaben" && (await sicht(a)).stand.entwurf.vorhaben.branche === B[1].wert, "zurück und etwas geändert: genau dort");
await PH.pruefPhase(a.token, { phase: "vorhaben", branche: B[1].wert, zwecke: [Z[1].wert] }, kontext);
await S1({ tab: "tab-3", nr: 2, schritt: "unterschrift", entwurf: { ft: true } }); ok((await sicht(a)).stand.stelle === "unterschrift" && (await sicht(a)).stand.entwurf.ft === true, "und wieder an der Unterschrift, mit Fast-Track");

// 5c. Anzeige für Team und Chefbüro: derselbe Schritt, Link springt dorthin
const f1 = (await ST.fortschrittFuer([a.id])).get(a.id)!; ok(f1.schritt === "unterschrift" && f1.nr === 10 && f1.von === 10 && f1.fehlt.length === 1 && f1.gerade && !!f1.link?.includes("?weiter=1") && f1.link.includes(a.ref), `Office: Schritt ${f1.nr} von ${f1.von}, ${f1.schrittText}`);
{ const { angeboteOffen } = await import("../server/lib/fiaon-global-backoffice"); const z = (await angeboteOffen()).find((x) => x.id === a.id); ok(z?.fortschritt?.schritt === "unterschrift", "„Offene Angebote“ zeigt denselben Schritt"); const l = (await A.angebotListe()).find((x: any) => x.id === a.id) as any; ok(l?.fortschritt?.schritt === "unterschrift", "das Chefbüro zeigt denselben Schritt"); }

// 5d. Verlassen: Aufgabe ans Team, Mail erst mit Schalter, dann genau eine
const mittag = new Date(); const setz = async (x: { id: number }, min: number) => { await q`UPDATE fiaon_pruef_stand SET zuletzt_am = NOW() - make_interval(mins => ${min}), verlassen_am = NOW() - make_interval(mins => ${min}) WHERE angebot_id = ${x.id}`; };
await S1({ tab: "tab-3", nr: 3, ende: true }); ok(!!(await stand(a.id)).verlassen_am, "„Seite verlassen“ kommt an");
const jetztTag = new Date(`${mittag.toISOString().slice(0, 10)}T11:00:00Z`), lauf = async (x: { id: number }, min: number) => { await q`UPDATE fiaon_pruef_stand SET zuletzt_am = ${new Date(jetztTag.getTime() - min * 60_000)}, verlassen_am = ${new Date(jetztTag.getTime() - min * 60_000)} WHERE angebot_id = ${x.id}`; return ST.abbruchLauf(jetztTag); };
const aufgabe = async (x: { ref: string }) => (await q`SELECT * FROM fiaon_betreiber_todos WHERE schluessel = ${ST.meldungSchluessel(x.ref)} ORDER BY id DESC`) as any[], von = (x: { email: string }) => post.filter((m) => m.an === x.email);
// E-692 (31.12.2026): neuer Ablauf (Schalter fehlt oder steht auf AUS) → keine Aufgabe und keine Mail ans Team, der Stand bleibt sichtbar.
for (const wert of [null, false] as const) {
  await anrufNeu(wert); const r = await lauf(a, 5), f = (await ST.fortschrittFuer([a.id])).get(a.id);
  ok(!(await aufgabe(a)).length && r.gemeldet === 0 && !post.length, `neuer Ablauf (Schalter ${wert === null ? "fehlt" : "aus"}): Prüfung unterbrochen, keine Aufgabe ans Team`);
  ok(f?.schritt === "unterschrift" && !(await stand(a.id)).gemeldet_am, "… „So weit ist der Kunde“ zeigt den Schritt trotzdem, nichts gilt als gemeldet");
}
await anrufNeu(true); // ab hier der alte Ablauf mit Aufgabe
await lauf(a, 2); ok(!(await aufgabe(a)).length, "nach zwei Minuten noch keine Aufgabe");
await lauf(a, 5); { const t = await aufgabe(a); ok(t.length === 1 && /Nur noch die Unterschrift fehlt: Mara Kunde/.test(t[0].titel) && t[0].text.includes("?weiter=1") && t[0].text.includes("Unterschreiben muss der Kunde selbst"), `nach fünf Minuten: Aufgabe „${t[0]?.titel}“`); }
await lauf(a, 9); ok((await aufgabe(a)).length === 1 && !post.length, "derselbe Besuch: keine zweite Aufgabe; Schalter aus: keine Mail");
await ST.abbruchSchalten(true); const r1 = await lauf(a, 9);
ok(r1.versandt === 1 && von(a).length === 1 && von(a)[0].betreff === "Ihre Unterschrift fehlt noch" && /weiter=1/.test(von(a)[0].html) && von(a)[0].html.includes(a.ref), `Schalter an: genau eine Mail „${von(a)[0]?.betreff}“ mit dem Sprung an die Stelle (${JSON.stringify(r1)}, ${(await stand(a.id)).mail_stand})`);
await lauf(a, 12); ok(von(a).length === 1, "der nächste Lauf schickt nichts doppelt");
{ const [p] = (await q`SELECT * FROM fiaon_pruef_erinnerung WHERE angebot_id = ${a.id}`) as any[]; ok(p?.stopp_grund === "nur die Mail zum Schritt", "von Hand verschickte Seite: keine tägliche Erinnerung, nur die Mail zum Schritt"); }
ok(((await ST.fortschrittFuer([a.id])).get(a.id)?.mailAm ?? null) !== null, "das Office sieht, dass die Mail raus ist");
// Ausnahmeliste, Antwort, neuer Schritt, Start
const b = await seite("Ausnahme", true); await ST.standSpeichern(b.token, { tab: "b", nr: 1, art: "phasen", schritt: "person", entwurf: { person: { ...person, geboren: "" } } }, kunde); await ST.abbruchNichtSetzen([b.id]); await lauf(b, 9);
ok(!von(b).length && (await aufgabe(b)).length === 1, "Ausnahmeliste: keine Mail, das Team weiß es trotzdem"); await ST.abbruchNichtSetzen([]);
const c = await seite("Antwort", true); await ST.standSpeichern(c.token, { tab: "c", nr: 1, art: "phasen", schritt: "person", entwurf: { person: { ...person, geboren: "" } } }, kunde); await lauf(c, 9); ok(von(c).length === 1 && von(c)[0].betreff === "Ihre Angaben zur Person fehlen noch", `anderer Schritt, andere Mail: „${von(c)[0]?.betreff}“`);
const d = await seite("Nurgeschaut", true); await q`INSERT INTO fiaon_global_angebot_lesen (angebot_id, besuch, beginn, zuletzt, sekunden, abschnitte, intern, roboter) VALUES (${d.id}, ${`e672-${K}`}, ${new Date(jetztTag.getTime() - 70 * 60_000)}, ${new Date(jetztTag.getTime() - 65 * 60_000)}, 40, ${q.json({ "phase-start": { t: "Start", o: 0, s: 40 } } as any)}, FALSE, FALSE)`.catch((e: any) => ok(false, `Lesemessung: ${e.message}`));
await ST.abbruchLauf(jetztTag); ok(von(d).length === 1 && von(d)[0].betreff === "Ihre Prüfung liegt für Sie bereit" && !(await aufgabe(d)).length, `nur angesehen: ruhige Mail, keine Aufgabe (${von(d)[0]?.betreff})`);
// Vor E-672 bis zur Unterschrift gekommen: Team und Mail nennen den echten Schritt
const h = await seite("Vorher", true); await q`INSERT INTO fiaon_global_angebot_lesen (angebot_id, besuch, beginn, zuletzt, sekunden, abschnitte, intern, roboter) VALUES (${h.id}, ${`e672h-${K}`}, ${new Date(jetztTag.getTime() - 40 * 60_000)}, ${new Date(jetztTag.getTime() - 25 * 60_000)}, 400, ${q.json({ "phase-start": { t: "Start", o: 0, s: 10 }, "phase-unterschrift": { t: "Unterschrift", o: 9, s: 19 } } as any)}, FALSE, FALSE)`;
ok((await ST.fortschrittFuer([h.id])).get(h.id)?.schritt === "unterschrift", "Besuch von vor dem Umbau: Office zeigt trotzdem „Unterschrift“");
// E-692: neuer Ablauf mit eingeschalteter Mail → dieselbe eine Mail zum Schritt, aber keine Aufgabe ans Team; eine alte Aufgabe schließt sich weiter von selbst.
await anrufNeu(false);
const n6 = await seite("Neuerablauf", true); await ST.standSpeichern(n6.token, { tab: "n", nr: 1, art: "phasen", schritt: "person", entwurf: { person: { ...person, geboren: "" } } }, kunde); await lauf(n6, 9);
ok(von(n6).length === 1 && von(n6)[0].betreff === "Ihre Angaben zur Person fehlen noch" && !(await aufgabe(n6)).length, `neuer Ablauf: die Mail zum Schritt geht hinaus, keine Aufgabe („${von(n6)[0]?.betreff}“)`);
await anrufNeu(true);
// Alte Seite
const s2 = await seite("Altseite", false); ok((await sicht(s2)).stand?.lage.art === "seite" && !(await sicht(s2)).phasen, "ältere Seite: eigener Weg");
await ST.standSpeichern(s2.token, { tab: "s", nr: 1, art: "seite", schritt: "person", entwurf: { person: { ...person, geboren: "1988-03-14" } } }, kunde); { const s = (await sicht(s2)).stand; ok(s.stelle === "person" && s.entwurf.person.geboren === "14.03.1988", "ältere Seite: Angaben halb getippt gespeichert"); }
await KS.kapitalCAngabenSpeichern(s2.token, { vorname: "Mara", nachname: "Altseite", geburtsdatum: "1988-03-14", geburtsort: "", staatsangehoerigkeit: "", strasse: "Musterweg 5", plz: "80331", ort: "München", land: "DE" }, kontext); await ST.standAngabenFertig(s2.token);
ok((await sicht(s2)).stand.stelle === "name", "danach fehlt der Name"); await ST.standSpeichern(s2.token, { tab: "s", nr: 2, art: "seite", schritt: "unterschrift", entwurf: { llc } }, kunde); ok((await sicht(s2)).stand.stelle === "unterschrift", "mit Name fehlt nur die Unterschrift");
await lauf(s2, 9); ok(von(s2).length === 1 && von(s2)[0].betreff === "Ihre Unterschrift fehlt noch", "ältere Seite: dieselbe Mail zur Unterschrift");
// Gestartet: Entwurf weg, Aufgabe zu — auch im neuen Ablauf (E-692), sonst bliebe eine Aufgabe von vorher stehen
await anrufNeu(false);
await q`UPDATE fiaon_global_angebote SET status = 'zurueckgezogen' WHERE id = ${a.id}`; await ST.abbruchLauf(jetztTag);
ok((await aufgabe(a))[0].status === "erledigt" && JSON.stringify((await stand(a.id)).entwurf) === "{}", "beendet: Aufgabe schließt sich, Entwurf ist gelöscht");
ok(!(await S1({ tab: "tab-9", nr: 1, schritt: "person" })).ok, "danach wird nichts mehr gespeichert");
await ST.abbruchSchalten(false); for (const x of [b, c, d, h, s2, n6]) await q`UPDATE fiaon_global_angebote SET status = 'zurueckgezogen' WHERE id = ${x.id}`; await ST.abbruchLauf(jetztTag);
for (const k of [PRUEF_PHASEN_SCHALTER, PRUEF_PHASEN_AB, ANRUF_NEU]) { const alt = SCHALTER_VORHER.find((x) => x.key === k); alt ? await q`UPDATE fiaon_settings SET value = ${alt.value} WHERE key = ${k}` : await q`DELETE FROM fiaon_settings WHERE key = ${k}`; }
console.log(`E-672: ${gut} gut, ${schlecht} offen`); process.exit(schlecht ? 1 : 0);
